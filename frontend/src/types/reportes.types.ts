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

export interface ConteoCerradoResumen {
  id_conteo: number;
  tipo: 'Completo' | 'Parcial';
  fecha_corte: string;
  fecha_cierre: string;
  items: number;
  exactos: number;
  ira_porcentaje: number | null;
}

export interface ReporteIndicadores {
  ira: {
    ultimo_ira_porcentaje: number | null;
    ultimo_conteo: ConteoCerradoResumen | null;
    historial_cerrados: ConteoCerradoResumen[];
  };
  ipp: {
    ipp_porcentaje: number;
    costo_perdidas_caducidad: number;
    unidades_caducadas: number;
    total_retiros: number;
    valor_inventario: number;
    detalle_por_producto: Array<{
      producto: string;
      categoria: string | null;
      unidades: number;
      perdida: number;
    }>;
  };
  alertas: {
    vencidos: { lotes: number; unidades: number };
    por_vencer: { lotes: number; unidades: number };
    vigentes: { lotes: number; unidades: number };
  };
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
