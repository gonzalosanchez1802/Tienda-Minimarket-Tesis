import type { Categoria } from './categoria.types';

export interface Producto {
  id_producto: number;
  codigo_barras: string | null;
  nombre: string;
  id_categoria: number | null;
  categoria?: Categoria | null;
  stock_actual: number;
  stock_vigente?: number;
  stock_minimo: number;
  precio_compra: number;
  costo_unitario?: number | null;
  costo_estudio: number | null;
  precio_venta: number;
  activo: boolean;
  es_perecible: boolean;
  creado_en: string;
}

export interface CreateProductoDto {
  codigo_barras?: string;
  nombre: string;
  id_categoria?: number;
  stock_actual?: number;
  stock_minimo?: number;
  precio_compra: number;
  costo_unitario?: number | null;
  costo_estudio?: number | null;
  precio_venta: number;
  activo?: boolean;
  es_perecible?: boolean;
}

export type UpdateProductoDto = Partial<CreateProductoDto>;
