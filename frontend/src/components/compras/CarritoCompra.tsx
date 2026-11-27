import type { CarritoCompraItem } from '../../types/compra.types';

interface CarritoCompraProps {
  items: CarritoCompraItem[];
  proveedorSeleccionado: boolean;
  procesando: boolean;
  error: string | null;
  onCambiarCantidad: (id_producto: number, cantidad: number) => void;
  onCambiarPrecio: (id_producto: number, precio: number) => void;
  onCambiarFechaCaducidad: (id_producto: number, fecha: string) => void;
  onEliminar: (id_producto: number) => void;
  onRegistrar: () => void;
}

export function CarritoCompra({
  items,
  proveedorSeleccionado,
  procesando,
  error,
  onCambiarCantidad,
  onCambiarPrecio,
  onCambiarFechaCaducidad,
  onEliminar,
  onRegistrar,
}: CarritoCompraProps) {
  const total = items.reduce((acc, item) => acc + item.cantidad * item.precio_unitario, 0);
  const carritoVacio = items.length === 0;
  const faltaFechaCaducidad = items.some((item) => item.es_perecible && !item.fecha_caducidad);

  return (
    <div className="flex h-full flex-col">
      <h2 className="mb-3 text-lg font-semibold text-slate-800 dark:text-white">Ingreso de mercadería</h2>

      <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
        {carritoVacio && (
          <p className="p-6 text-center text-sm text-slate-400">
            Agrega productos desde el catálogo para armar el ingreso
          </p>
        )}

        <ul className="divide-y divide-slate-100 dark:divide-slate-700">
          {items.map((item) => (
            <li key={item.id_producto} className="px-4 py-3">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-800 dark:text-white">{item.nombre}</p>
                  {item.es_perecible && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                      Perecible
                    </span>
                  )}
                </div>
                <button
                  onClick={() => onEliminar(item.id_producto)}
                  className="shrink-0 text-xs text-red-500 hover:text-red-700 hover:underline"
                >
                  Quitar
                </button>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">Cantidad</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.cantidad}
                    onChange={(e) => onCambiarCantidad(item.id_producto, Number(e.target.value))}
                    className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">
                    Precio unit.
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.precio_unitario}
                    onChange={(e) => onCambiarPrecio(item.id_producto, Number(e.target.value))}
                    className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                {item.es_perecible && (
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-amber-600 dark:text-amber-400">
                      Caducidad *
                    </label>
                    <input
                      type="date"
                      required
                      value={item.fecha_caducidad}
                      onChange={(e) =>
                        onCambiarFechaCaducidad(item.id_producto, e.target.value)
                      }
                      className={`rounded-lg border px-2 py-1 text-sm dark:bg-slate-900 dark:text-white ${
                        item.fecha_caducidad
                          ? 'border-slate-300 dark:border-slate-700'
                          : 'border-amber-400 dark:border-amber-500'
                      }`}
                    />
                  </div>
                )}

                <p className="ml-auto text-sm font-semibold text-slate-800 dark:text-white">
                  S/ {(item.cantidad * item.precio_unitario).toFixed(2)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-base font-medium text-slate-600 dark:text-slate-300">Total ingreso</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">S/ {total.toFixed(2)}</span>
        </div>

        {!proveedorSeleccionado && !carritoVacio && (
          <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
            Selecciona un proveedor antes de registrar el ingreso
          </p>
        )}

        {faltaFechaCaducidad && !carritoVacio && (
          <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
            Indica la fecha de caducidad para todos los productos perecibles
          </p>
        )}

        {error && (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          onClick={onRegistrar}
          disabled={carritoVacio || !proveedorSeleccionado || faltaFechaCaducidad || procesando}
          className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none dark:disabled:bg-slate-700"
        >
          {procesando ? 'Registrando...' : 'Registrar ingreso'}
        </button>
      </div>
    </div>
  );
}
