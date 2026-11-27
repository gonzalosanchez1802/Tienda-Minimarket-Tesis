import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, MoreThan, Repository } from 'typeorm';
import { Lote } from './entities/lote.entity';
import { Configuracion } from './entities/configuracion.entity';

export type EstadoLote = 'Vencido' | 'Por vencer' | 'Vigente';

export interface LoteEstadoItem {
  id_lote: number;
  id_producto: number;
  producto: string;
  categoria: string | null;
  fecha_caducidad: string;
  cantidad_disponible: number;
  costo_unitario: number;
  dias_restantes: number;
  estado: EstadoLote;
}

export interface ResumenAlertas {
  umbral_alerta_dias: number;
  vencidos: { lotes: number; unidades: number };
  por_vencer: { lotes: number; unidades: number };
  vigentes: { lotes: number; unidades: number };
  total_lotes_con_stock: number;
}

const CLAVE_UMBRAL = 'umbral_alerta_dias';
const UMBRAL_POR_DEFECTO = 15;

@Injectable()
export class LotesService {
  constructor(
    @InjectRepository(Lote)
    private readonly loteRepository: Repository<Lote>,
    @InjectRepository(Configuracion)
    private readonly configRepository: Repository<Configuracion>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(idProducto?: number, soloDisponibles = true): Promise<Lote[]> {
    const where: Record<string, any> = {};
    if (idProducto !== undefined) {
      where.id_producto = idProducto;
    }
    if (soloDisponibles) {
      where.cantidad_disponible = MoreThan(0);
    }

    return this.loteRepository.find({
      where,
      relations: { producto: true },
      order: { fecha_caducidad: 'ASC', id_lote: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Lote> {
    const lote = await this.loteRepository.findOne({
      where: { id_lote: id },
      relations: { producto: true },
    });
    if (!lote) {
      throw new NotFoundException(`Lote con id ${id} no encontrado`);
    }
    return lote;
  }

  async obtenerAlertas(estado?: EstadoLote, idProducto?: number): Promise<LoteEstadoItem[]> {
    const condiciones: string[] = [];
    const params: any[] = [];

    if (estado) {
      condiciones.push('estado = ?');
      params.push(estado);
    }
    if (idProducto !== undefined) {
      condiciones.push('id_producto = ?');
      params.push(idProducto);
    }

    const whereSql = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    const rows: any[] = await this.dataSource.query(
      `SELECT id_lote, id_producto, producto, categoria,
              DATE_FORMAT(fecha_caducidad, '%Y-%m-%d') AS fecha_caducidad,
              cantidad_disponible, costo_unitario, dias_restantes, estado
         FROM v_lotes_estado
         ${whereSql}
        ORDER BY dias_restantes ASC, id_lote ASC`,
      params,
    );

    return rows.map((r) => ({
      id_lote: Number(r.id_lote),
      id_producto: Number(r.id_producto),
      producto: r.producto,
      categoria: r.categoria ?? null,
      fecha_caducidad: r.fecha_caducidad,
      cantidad_disponible: Number(r.cantidad_disponible),
      costo_unitario: Number(r.costo_unitario),
      dias_restantes: Number(r.dias_restantes),
      estado: r.estado as EstadoLote,
    }));
  }

  async obtenerResumenAlertas(): Promise<ResumenAlertas> {
    const umbral = await this.obtenerUmbralAlerta();
    const rows: any[] = await this.dataSource.query(
      `SELECT estado,
              COUNT(*) AS cantidad_lotes,
              COALESCE(SUM(cantidad_disponible), 0) AS total_unidades
         FROM v_lotes_estado
        GROUP BY estado`,
    );

    const resumen: ResumenAlertas = {
      umbral_alerta_dias: umbral.valor,
      vencidos: { lotes: 0, unidades: 0 },
      por_vencer: { lotes: 0, unidades: 0 },
      vigentes: { lotes: 0, unidades: 0 },
      total_lotes_con_stock: 0,
    };

    for (const r of rows) {
      const entry = {
        lotes: Number(r.cantidad_lotes),
        unidades: Number(r.total_unidades),
      };
      resumen.total_lotes_con_stock += entry.lotes;

      if (r.estado === 'Vencido') resumen.vencidos = entry;
      else if (r.estado === 'Por vencer') resumen.por_vencer = entry;
      else if (r.estado === 'Vigente') resumen.vigentes = entry;
    }

    return resumen;
  }

  async obtenerStockVigenteProducto(
    idProducto: number,
  ): Promise<{ id_producto: number; stock_vigente: number; stock_vencido: number }> {
    const [row]: any[] = await this.dataSource.query(
      `SELECT
         COALESCE(SUM(CASE WHEN fecha_caducidad >= fn_hoy_lima() THEN cantidad_disponible ELSE 0 END), 0) AS stock_vigente,
         COALESCE(SUM(CASE WHEN fecha_caducidad < fn_hoy_lima() THEN cantidad_disponible ELSE 0 END), 0) AS stock_vencido
       FROM lotes
       WHERE id_producto = ? AND cantidad_disponible > 0`,
      [idProducto],
    );

    return {
      id_producto: idProducto,
      stock_vigente: Number(row?.stock_vigente ?? 0),
      stock_vencido: Number(row?.stock_vencido ?? 0),
    };
  }

  async obtenerInconsistencias(): Promise<
    Array<{ id_producto: number; nombre: string; stock_actual: number; suma_lotes: number }>
  > {
    const rows: any[] = await this.dataSource.query(
      `SELECT id_producto, nombre, stock_actual, suma_lotes FROM v_inconsistencias_lotes`,
    );

    return rows.map((r) => ({
      id_producto: Number(r.id_producto),
      nombre: r.nombre,
      stock_actual: Number(r.stock_actual),
      suma_lotes: Number(r.suma_lotes),
    }));
  }

  async obtenerUmbralAlerta(): Promise<{
    clave: string;
    valor: number;
    descripcion: string | null;
  }> {
    const config = await this.configRepository.findOne({ where: { clave: CLAVE_UMBRAL } });
    const parsed = config ? parseInt(config.valor, 10) : UMBRAL_POR_DEFECTO;

    return {
      clave: CLAVE_UMBRAL,
      valor: !isNaN(parsed) ? parsed : UMBRAL_POR_DEFECTO,
      descripcion:
        config?.descripcion ??
        'Días antes de la caducidad en que un lote pasa a estado "Por vencer"',
    };
  }

  async actualizarUmbralAlerta(dias: number): Promise<{
    clave: string;
    valor: number;
    descripcion: string | null;
  }> {
    let config = await this.configRepository.findOne({ where: { clave: CLAVE_UMBRAL } });

    if (!config) {
      config = this.configRepository.create({
        clave: CLAVE_UMBRAL,
        valor: String(dias),
        descripcion: 'Días antes de la caducidad en que un lote pasa a estado "Por vencer"',
      });
    } else {
      config.valor = String(dias);
    }

    await this.configRepository.save(config);

    return {
      clave: config.clave,
      valor: dias,
      descripcion: config.descripcion,
    };
  }
}
