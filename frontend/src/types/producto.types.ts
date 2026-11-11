export interface Producto {
  id_producto: number;
  codigo_barras: string | null;
  nombre: string;
  id_categoria: number | null;
  stock_actual: number;
  stock_minimo: number;
  precio_compra: number;
  precio_venta: number;
  activo: boolean;
  creado_en: string;
}

export interface CreateProductoDto {
  codigo_barras?: string;
  nombre: string;
  id_categoria?: number;
  stock_actual?: number;
  stock_minimo?: number;
  precio_compra: number;
  precio_venta: number;
  activo?: boolean;
}

export type UpdateProductoDto = Partial<CreateProductoDto>;