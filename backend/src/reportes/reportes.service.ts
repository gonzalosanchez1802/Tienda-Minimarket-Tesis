import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface InventarioValorizadoItem {
  id_producto: number;
  nombre: string;
  categoria: string | null;
  es_perecible: boolean;
  stock_actual: number;
  costo_unitario: number;
  valor: number;
}

export interface ReporteInventarioValorizado {
  total_productos: number;
  total_unidades: number;
  valor_total: number;
  items: InventarioValorizadoItem[];
}

export interface OperacionDiariaItem {
  fecha: string;
  compras: number;
  lotes_entrada: number;
  ventas: number;
  lineas_salida: number;
  mermas: number;
  conteos: number;
  total_operaciones: number;
}

@Injectable()
export class ReportesService {
  constructor(private readonly dataSource: DataSource) {}

  async obtenerInventarioValorizado(): Promise<ReporteInventarioValorizado> {
    const rows: any[] = await this.dataSource.query(
      `SELECT id_producto, nombre, categoria, es_perecible,
              stock_actual, costo_unitario, valor
         FROM v_inventario_valorizado
        ORDER BY nombre ASC`,
    );

    const items: InventarioValorizadoItem[] = rows.map((r) => ({
      id_producto: Number(r.id_producto),
      nombre: r.nombre,
      categoria: r.categoria ?? null,
      es_perecible: Boolean(r.es_perecible),
      stock_actual: Number(r.stock_actual),
      costo_unitario: Number(r.costo_unitario),
      valor: Number(r.valor),
    }));

    const totalUnidades = Number(
      items.reduce((acc, item) => acc + item.stock_actual, 0).toFixed(2),
    );
    const valorTotal = Number(
      items.reduce((acc, item) => acc + item.valor, 0).toFixed(2),
    );

    return {
      total_productos: items.length,
      total_unidades: totalUnidades,
      valor_total: valorTotal,
      items,
    };
  }

  async obtenerIndicadores(desde?: string, hasta?: string) {
    // 1. IRA: historial de conteos cerrados desde v_conteo_resumen
    const conteosRows: any[] = await this.dataSource.query(
      `SELECT id_conteo, tipo, estado, fecha_corte, fecha_cierre,
              items, contados, exactos, ira_porcentaje
         FROM v_conteo_resumen
        WHERE estado = 'Cerrado'
        ORDER BY fecha_cierre DESC, id_conteo DESC`,
    );

    const conteosCerrados = conteosRows.map((r) => ({
      id_conteo: Number(r.id_conteo),
      tipo: r.tipo,
      fecha_corte: r.fecha_corte,
      fecha_cierre: r.fecha_cierre,
      items: Number(r.items ?? 0),
      exactos: Number(r.exactos ?? 0),
      ira_porcentaje: r.ira_porcentaje !== null ? Number(r.ira_porcentaje) : null,
    }));

    const ultimoConteo = conteosCerrados[0] ?? null;

    // 2. IPP: pérdidas por caducidad / valor del inventario
    const condicionesMerma: string[] = [];
    const paramsMerma: any[] = [];
    if (desde) {
      condicionesMerma.push('DATE(fecha) >= ?');
      paramsMerma.push(desde.slice(0, 10));
    }
    if (hasta) {
      condicionesMerma.push('DATE(fecha) <= ?');
      paramsMerma.push(hasta.slice(0, 10));
    }
    const whereMerma =
      condicionesMerma.length > 0 ? `WHERE ${condicionesMerma.join(' AND ')}` : '';

    const [mermaTotales]: any[] = await this.dataSource.query(
      `SELECT COALESCE(SUM(perdida), 0) AS total_perdida,
              COALESCE(SUM(cantidad), 0) AS total_unidades,
              COUNT(*) AS total_retiros
         FROM v_mermas_caducidad
         ${whereMerma}`,
      paramsMerma,
    );

    const topPerdidasRows: any[] = await this.dataSource.query(
      `SELECT producto, categoria,
              COALESCE(SUM(cantidad), 0) AS unidades,
              COALESCE(SUM(perdida), 0) AS perdida
         FROM v_mermas_caducidad
         ${whereMerma}
        GROUP BY producto, categoria
        ORDER BY perdida DESC`,
      paramsMerma,
    );

    const [invValor]: any[] = await this.dataSource.query(
      `SELECT COALESCE(SUM(valor), 0) AS valor_total FROM v_inventario_valorizado`,
    );

    const costoPerdidas = Number(mermaTotales?.total_perdida ?? 0);
    const valorInventario = Number(invValor?.valor_total ?? 0);
    const ippPorcentaje =
      valorInventario > 0
        ? Number(((costoPerdidas / valorInventario) * 100).toFixed(2))
        : 0;

    // 3. Alertas vigentes
    const alertasRows: any[] = await this.dataSource.query(
      `SELECT estado,
              COUNT(*) AS lotes,
              COALESCE(SUM(cantidad_disponible), 0) AS unidades
         FROM v_lotes_estado
        GROUP BY estado`,
    );

    const alertas = {
      vencidos: { lotes: 0, unidades: 0 },
      por_vencer: { lotes: 0, unidades: 0 },
      vigentes: { lotes: 0, unidades: 0 },
    };
    for (const r of alertasRows) {
      const dato = { lotes: Number(r.lotes), unidades: Number(r.unidades) };
      if (r.estado === 'Vencido') alertas.vencidos = dato;
      else if (r.estado === 'Por vencer') alertas.por_vencer = dato;
      else if (r.estado === 'Vigente') alertas.vigentes = dato;
    }

    return {
      ira: {
        ultimo_ira_porcentaje: ultimoConteo?.ira_porcentaje ?? null,
        ultimo_conteo: ultimoConteo,
        historial_cerrados: conteosCerrados,
      },
      ipp: {
        ipp_porcentaje: ippPorcentaje,
        costo_perdidas_caducidad: Number(costoPerdidas.toFixed(2)),
        unidades_caducadas: Number(mermaTotales?.total_unidades ?? 0),
        total_retiros: Number(mermaTotales?.total_retiros ?? 0),
        valor_inventario: Number(valorInventario.toFixed(2)),
        detalle_por_producto: topPerdidasRows.map((r) => ({
          producto: r.producto,
          categoria: r.categoria ?? null,
          unidades: Number(r.unidades),
          perdida: Number(r.perdida),
        })),
      },
      alertas,
    };
  }

  async obtenerOperacionesDiarias(
    desde?: string,
    hasta?: string,
  ): Promise<OperacionDiariaItem[]> {
    const construirFiltroFecha = (campo: string) => {
      const cond: string[] = [];
      const params: any[] = [];
      if (desde) {
        cond.push(`DATE(${campo}) >= ?`);
        params.push(desde.slice(0, 10));
      }
      if (hasta) {
        cond.push(`DATE(${campo}) <= ?`);
        params.push(hasta.slice(0, 10));
      }
      return {
        whereSql: cond.length > 0 ? `WHERE ${cond.join(' AND ')}` : '',
        params,
      };
    };

    const fCompras = construirFiltroFecha('c.fecha');
    const fVentas = construirFiltroFecha('v.fecha');
    const fMermas = construirFiltroFecha('m.fecha');
    const fConteos = construirFiltroFecha('ct.fecha_corte');

    const [comprasRows, ventasRows, mermasRows, conteosRows]: [any[], any[], any[], any[]] =
      await Promise.all([
        this.dataSource.query(
          `SELECT DATE_FORMAT(c.fecha, '%Y-%m-%d') AS fecha,
                  COUNT(DISTINCT c.id_compra) AS compras,
                  COUNT(dc.id_detalle_compra) AS lotes_entrada
             FROM compras c
             LEFT JOIN detalle_compras dc ON dc.id_compra = c.id_compra
             ${fCompras.whereSql}
            GROUP BY DATE_FORMAT(c.fecha, '%Y-%m-%d')`,
          fCompras.params,
        ),
        this.dataSource.query(
          `SELECT DATE_FORMAT(v.fecha, '%Y-%m-%d') AS fecha,
                  COUNT(DISTINCT v.id_venta) AS ventas,
                  COUNT(dv.id_detalle_venta) AS lineas_salida
             FROM ventas v
             LEFT JOIN detalle_ventas dv ON dv.id_venta = v.id_venta
             ${fVentas.whereSql}
            GROUP BY DATE_FORMAT(v.fecha, '%Y-%m-%d')`,
          fVentas.params,
        ),
        this.dataSource.query(
          `SELECT DATE_FORMAT(m.fecha, '%Y-%m-%d') AS fecha,
                  COUNT(*) AS mermas
             FROM mermas m
             ${fMermas.whereSql}
            GROUP BY DATE_FORMAT(m.fecha, '%Y-%m-%d')`,
          fMermas.params,
        ),
        this.dataSource.query(
          `SELECT DATE_FORMAT(ct.fecha_corte, '%Y-%m-%d') AS fecha,
                  COUNT(*) AS conteos
             FROM conteos ct
             ${fConteos.whereSql}
            GROUP BY DATE_FORMAT(ct.fecha_corte, '%Y-%m-%d')`,
          fConteos.params,
        ),
      ]);

    const mapa = new Map<string, OperacionDiariaItem>();
    const obtenerOCrear = (fecha: string): OperacionDiariaItem => {
      let item = mapa.get(fecha);
      if (!item) {
        item = {
          fecha,
          compras: 0,
          lotes_entrada: 0,
          ventas: 0,
          lineas_salida: 0,
          mermas: 0,
          conteos: 0,
          total_operaciones: 0,
        };
        mapa.set(fecha, item);
      }
      return item;
    };

    for (const r of comprasRows) {
      const item = obtenerOCrear(r.fecha);
      item.compras = Number(r.compras);
      item.lotes_entrada = Number(r.lotes_entrada);
    }
    for (const r of ventasRows) {
      const item = obtenerOCrear(r.fecha);
      item.ventas = Number(r.ventas);
      item.lineas_salida = Number(r.lineas_salida);
    }
    for (const r of mermasRows) {
      const item = obtenerOCrear(r.fecha);
      item.mermas = Number(r.mermas);
    }
    for (const r of conteosRows) {
      const item = obtenerOCrear(r.fecha);
      item.conteos = Number(r.conteos);
    }

    return Array.from(mapa.values())
      .map((item) => ({
        ...item,
        total_operaciones: item.compras + item.ventas + item.mermas + item.conteos,
      }))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }
}
