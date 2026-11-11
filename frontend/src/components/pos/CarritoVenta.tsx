import { useEffect } from 'react';
import type { CarritoItem } from '../../types/venta.types';
import { Spinner } from '../common/Spinner';
import { generarTicketVenta, type TicketVentaData } from '../../utils/generarTicketVenta';

interface CarritoVentaProps {
  items: CarritoItem[];
  procesando: boolean;
  error: string | null;
  ventaExitosa: TicketVentaData | null;
  onIncrementar: (id_producto: number) => void;
  onDecrementar: (id_producto: number) => void;
  onEliminar: (id_producto: number) => void;
  onProcesar: () => void;
  onNuevaVenta: () => void;
}

export function CarritoVenta({
  items,
  procesando,
  error,
  ventaExitosa,
  onIncrementar,
  onDecrementar,
  onEliminar,
  onProcesar,
  onNuevaVenta,
}: CarritoVentaProps) {
  const total = items.reduce((acc, item) => acc + item.cantidad * item.precio_unitario, 0);
  const carritoVacio = items.length === 0;

  // Imprime automáticamente apenas se confirma la venta (una sola vez por venta,
  // ya que el efecto solo se dispara cuando ventaExitosa cambia de null a un objeto)
  useEffect(() => {
    if (ventaExitosa) {
      generarTicketVenta(ventaExitosa);
    }
  }, [ventaExitosa]);

  return (
    <div className="flex h-full flex-col">
      <h2 className="mb-3 text-lg font-semibold text-slate-800 dark:text-white">Ticket de venta</h2>

      <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
        {carritoVacio && (
          <p className="p-6 text-center text-sm text-slate-400 dark:text-slate-500">
            Agrega productos desde el buscador para iniciar la venta
          </p>
        )}

        <ul className="divide-y divide-slate-100 dark:divide-slate-700">
          {items.map((item) => {
            const excedeStock = item.cantidad > item.stock_disponible;
            return (
              <li key={item.id_producto} className="px-4 py-3">
                <div className="mb-1.5 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-800 dark:text-white">{item.nombre}</p>
                  <button
                    onClick={() => onEliminar(item.id_producto)}
                    className="text-xs text-red-500 hover:text-red-700 hover:underline dark:text-red-400 dark:hover:text-red-300"
                  >
                    Quitar
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onDecrementar(item.id_producto)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-medium text-slate-800 dark:text-white">
                      {item.cantidad}
                    </span>
                    <button
                      onClick={() => onIncrementar(item.id_producto)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      +
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    S/ {(item.cantidad * item.precio_unitario).toFixed(2)}
                  </p>
                </div>

                {excedeStock && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                    Solo hay {item.stock_disponible} en stock
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-base font-medium text-slate-600 dark:text-slate-300">Total</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            S/ {total.toFixed(2)}
          </span>
        </div>

        {error && (
          <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          onClick={onProcesar}
          disabled={carritoVacio || procesando}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none dark:disabled:bg-slate-700"
        >
          {procesando && <Spinner className="h-4 w-4" />}
          {procesando ? 'Procesando...' : 'Procesar venta'}
        </button>
      </div>

      {ventaExitosa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl dark:bg-slate-800">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-3xl dark:bg-emerald-500/10">
              ✅
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Venta registrada</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Ticket N° {String(ventaExitosa.id_venta).padStart(6, '0')}
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
              S/ {ventaExitosa.total.toFixed(2)}
            </p>

            <div className="mt-6 flex flex-col gap-2">
              <button
                onClick={() => generarTicketVenta(ventaExitosa)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                🖨️ Imprimir de nuevo
              </button>
              <button
                onClick={onNuevaVenta}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-colors duration-200 hover:bg-blue-700"
              >
                Nueva venta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}