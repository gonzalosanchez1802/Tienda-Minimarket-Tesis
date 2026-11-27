import { useState } from 'react';
import { BuscadorProducto } from '../components/pos/BuscadorProducto';
import { CarritoVenta } from '../components/pos/CarritoVenta';
import { ventaService } from '../services/ventaService';
import { useAuth } from '../hooks/useAuth';
import { extraerMensajeError } from '../utils/extraerMensajeError';
import type { TicketVentaData } from '../utils/generarTicketVenta';
import type { Producto } from '../types/producto.types';
import type { CarritoItem, CreateVentaDto } from '../types/venta.types';

export function VentasPage() {
  const { user } = useAuth();
  const [carrito, setCarrito] = useState<CarritoItem[]>([]);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [ventaExitosa, setVentaExitosa] = useState<TicketVentaData | null>(null);

  const handleAgregarAlCarrito = (producto: Producto) => {
    setError(null);
    const stockVendible = producto.stock_vigente ?? producto.stock_actual;
    if (stockVendible <= 0) return;

    setCarrito((prev) => {
      const existente = prev.find((item) => item.id_producto === producto.id_producto);

      if (existente) {
        if (existente.cantidad >= stockVendible) return prev;
        return prev.map((item) =>
          item.id_producto === producto.id_producto
            ? { ...item, cantidad: item.cantidad + 1, stock_disponible: stockVendible }
            : item,
        );
      }

      const nuevoItem: CarritoItem = {
        id_producto: producto.id_producto,
        nombre: producto.nombre,
        codigo_barras: producto.codigo_barras,
        precio_unitario: producto.precio_venta,
        cantidad: 1,
        stock_disponible: stockVendible,
      };
      return [...prev, nuevoItem];
    });
  };

  const handleIncrementar = (id_producto: number) => {
    setCarrito((prev) =>
      prev.map((item) =>
        item.id_producto === id_producto && item.cantidad < item.stock_disponible
          ? { ...item, cantidad: item.cantidad + 1 }
          : item,
      ),
    );
  };

  const handleDecrementar = (id_producto: number) => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.id_producto === id_producto ? { ...item, cantidad: item.cantidad - 1 } : item,
        )
        .filter((item) => item.cantidad > 0),
    );
  };

  const handleEliminar = (id_producto: number) => {
    setCarrito((prev) => prev.filter((item) => item.id_producto !== id_producto));
  };

  const handleProcesarVenta = async () => {
    if (carrito.length === 0 || !user || procesando) return;

    setProcesando(true);
    setError(null);

    const dto: CreateVentaDto = {
      tipo_comprobante: 'Nota',
      detalles: carrito.map((item) => ({
        id_producto: item.id_producto,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
      })),
    };

    const itemsParaTicket = carrito.map((item) => ({
      nombre: item.nombre,
      cantidad: item.cantidad,
      precio_unitario: item.precio_unitario,
    }));

    try {
      const venta = await ventaService.create(dto);

      setVentaExitosa({
        id_venta: venta.id_venta,
        fecha: venta.fecha,
        cajero: user.nombre_completo,
        tipo_comprobante: venta.tipo_comprobante,
        items: itemsParaTicket,
        total: venta.total,
      });

      setCarrito([]);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo procesar la venta'));
    } finally {
      setProcesando(false);
    }
  };

  const handleNuevaVenta = () => {
    setVentaExitosa(null);
  };

  return (
    <div className="flex h-screen flex-col bg-slate-50 p-6 transition-colors duration-300 dark:bg-slate-900">
      <h1 className="mb-4 text-xl font-semibold text-slate-800 dark:text-white">Punto de venta</h1>

      <div className="grid flex-1 grid-cols-1 gap-6 overflow-hidden md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800">
          <BuscadorProducto onAgregar={handleAgregarAlCarrito} refreshKey={refreshKey} />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800">
          <CarritoVenta
            items={carrito}
            procesando={procesando}
            error={error}
            ventaExitosa={ventaExitosa}
            onIncrementar={handleIncrementar}
            onDecrementar={handleDecrementar}
            onEliminar={handleEliminar}
            onProcesar={handleProcesarVenta}
            onNuevaVenta={handleNuevaVenta}
          />
        </div>
      </div>
    </div>
  );
}
