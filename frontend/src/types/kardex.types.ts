export type TipoMovimiento = 'Entrada' | 'Salida' | 'Merma' | 'Ajuste' | 'Stock inicial';

export interface MovimientoInventario {
  id_movimiento: number;
  tipo: TipoMovimiento;
  id_producto: number;
  cantidad: number;
  stock_resultante: number;
  fecha: string;
  motivo: string | null;
  referencia_tipo: string | null;
  referencia_id: number | null;
  id_usuario: number | null;
  id_lote: number | null;
  producto?: {
    id_producto: number;
    nombre: string;
    codigo_barras: string | null;
  };
  lote?: {
    id_lote: number;
    fecha_caducidad: string;
  } | null;
  usuario?: {
    id_usuario: number;
    nombre_completo: string;
    usuario: string;
  } | null;
}

export interface FiltroKardexParams {
  id_producto?: number;
  tipo?: TipoMovimiento;
  desde?: string;
  hasta?: string;
  limit?: number;
}
