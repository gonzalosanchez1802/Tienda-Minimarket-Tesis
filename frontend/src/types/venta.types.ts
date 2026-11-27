export interface CreateDetalleVentaDto {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
}

export interface CreateVentaDto {
  id_cliente?: number;
  id_usuario_cajero?: number;
  tipo_comprobante?: 'Boleta' | 'Nota';
  detalles: CreateDetalleVentaDto[];
}

export interface DetalleVenta {
  id_detalle_venta: number;
  id_venta: number;
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface Venta {
  id_venta: number;
  fecha: string;
  id_cliente: number;
  id_usuario_cajero: number;
  tipo_comprobante: string;
  total: number;
  detalles: DetalleVenta[];
}

// Item del carrito en el frontend: junta el producto elegido con la cantidad
// que el cajero está agregando. No se envía tal cual al backend.
export interface CarritoItem {
  id_producto: number;
  nombre: string;
  codigo_barras: string | null;
  precio_unitario: number;
  cantidad: number;
  stock_disponible: number;
}