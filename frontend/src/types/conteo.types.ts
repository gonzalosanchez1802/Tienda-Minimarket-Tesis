import type { Categoria } from './categoria.types';

export type TipoConteo = 'Completo' | 'Parcial';
export type EstadoConteo = 'Abierto' | 'Cerrado';

export interface ConteoResumen {
  id_conteo: number;
  tipo: TipoConteo;
  estado: EstadoConteo;
  fecha_corte: string;
  fecha_cierre: string | null;
  items: number;
  contados: number;
  exactos: number;
  ira_porcentaje: number | null;
}

export interface DetalleConteo {
  id_detalle_conteo: number;
  id_conteo: number;
  id_producto: number;
  stock_logico: number;
  stock_fisico: number | null;
  diferencia: number | null;
  exacto: boolean | null;
  movimiento_posterior: boolean;
  producto?: {
    id_producto: number;
    nombre: string;
    codigo_barras: string | null;
    es_perecible: boolean;
    categoria?: Categoria | null;
  };
}

export interface Conteo {
  id_conteo: number;
  tipo: TipoConteo;
  estado: EstadoConteo;
  fecha_corte: string;
  fecha_cierre: string | null;
  id_usuario: number;
  observacion: string | null;
  usuario?: {
    id_usuario: number;
    nombre_completo: string;
    usuario: string;
  };
  detalles: DetalleConteo[];
}

export interface AbrirConteoDto {
  tipo: TipoConteo;
  id_categoria?: number;
  observacion?: string;
}

export interface RegistrarCantidadesConteoDto {
  items: Array<{ id_producto: number; stock_fisico: number }>;
}

export interface ResultadoCierreConteo {
  id_conteo: number;
  tipo: TipoConteo;
  items_auditados: number;
  items_exactos: number;
  ira_porcentaje: number;
  con_movimiento_posterior: number;
}
