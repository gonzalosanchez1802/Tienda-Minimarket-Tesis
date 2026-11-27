export type MotivoMerma = 'Caducidad' | 'Deterioro' | 'Otro';

export interface Merma {
  id_merma: number;
  id_lote: number;
  id_producto: number;
  cantidad: number;
  motivo: MotivoMerma;
  costo_unitario: number;
  perdida: number;
  fecha: string;
  id_usuario: number;
  observacion: string | null;
  producto?: {
    id_producto: number;
    nombre: string;
    codigo_barras: string | null;
  };
  lote?: {
    id_lote: number;
    fecha_caducidad: string;
  };
  usuario?: {
    id_usuario: number;
    nombre_completo: string;
    usuario: string;
  };
}

export interface CreateMermaDto {
  id_lote: number;
  id_producto?: number;
  cantidad: number;
  motivo?: MotivoMerma;
  observacion?: string;
}
