export interface CreateDetalleCompraDto {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
}

export interface CreateCompraDto {
  id_proveedor: number;
  id_usuario: number;
  detalles: CreateDetalleCompraDto[];
}

export interface DetalleCompra {
  id_detalle_compra: number;
  id_compra: number;
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface Compra {
  id_compra: number;
  fecha: string;
  id_proveedor: number;
  id_usuario: number;
  total: number;
  detalles: DetalleCompra[];
}

// Item del carrito de compra en el frontend: junta el producto elegido con la
// cantidad y el precio de compra (editable). No se envía tal cual al backend.
export interface CarritoCompraItem {
  id_producto: number;
  nombre: string;
  codigo_barras: string | null;
  precio_unitario: number;
  cantidad: number;
}