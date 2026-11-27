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

export interface UmbralAlerta {
  clave: string;
  valor: number;
  descripcion: string | null;
}
