import { useEffect, useMemo, useState } from 'react';
import { productoService } from '../../services/productoService';
import type { Producto } from '../../types/producto.types';

interface BuscadorProductoProps {
  onAgregar: (producto: Producto) => void;
  refreshKey?: number;
}

export function BuscadorProducto({ onAgregar, refreshKey = 0 }: BuscadorProductoProps) {
  const [termino, setTermino] = useState('');
  const [catalogo, setCatalogo] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      setCargando(true);
      try {
        const data = await productoService.getAll({ estado: 'activos' });
        setCatalogo(data);
      } finally {
        setCargando(false);
      }
    })();
  }, [refreshKey]);

  const resultados = useMemo(() => {
    if (!termino.trim()) return catalogo;
    const q = termino.trim().toLowerCase();
    return catalogo.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        (p.codigo_barras ?? '').toLowerCase().includes(q),
    );
  }, [termino, catalogo]);

  return (
    <div className="flex h-full flex-col">
      <h2 className="mb-3 text-lg font-semibold text-slate-800 dark:text-white">
        Catálogo de productos
      </h2>

      <input
        type="text"
        autoFocus
        placeholder="Filtrar por nombre o código de barras..."
        value={termino}
        onChange={(e) => setTermino(e.target.value)}
        className="mb-4 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm shadow-sm transition-all duration-200 focus:border-blue-500 focus:shadow-md focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
      />

      <div className="flex-1 overflow-y-auto pr-1">
        {cargando && (
          <p className="p-6 text-center text-sm text-slate-400">Cargando catálogo...</p>
        )}

        {!cargando && resultados.length === 0 && (
          <p className="p-6 text-center text-sm text-slate-400">
            {termino ? `Sin resultados para "${termino}"` : 'No hay productos activos'}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {resultados.map((producto) => {
            const stockVendible = producto.stock_vigente ?? producto.stock_actual;
            const sinStock = stockVendible <= 0;
            const soloVencido =
              producto.es_perecible && producto.stock_actual > 0 && stockVendible <= 0;
            const stockBajo = !sinStock && stockVendible <= producto.stock_minimo;

            return (
              <button
                key={producto.id_producto}
                disabled={sinStock}
                onClick={() => onAgregar(producto)}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white p-3.5 text-left shadow-sm transition-all duration-300 dark:bg-slate-800 ${
                  sinStock
                    ? 'cursor-not-allowed border-slate-200 opacity-50 dark:border-slate-700'
                    : 'border-slate-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg dark:border-slate-700 dark:hover:border-blue-500/50'
                }`}
              >
                {soloVencido ? (
                  <span className="absolute right-2 top-2 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-400">
                    Lote vencido
                  </span>
                ) : (
                  stockBajo && (
                    <span className="absolute right-2 top-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                      Stock bajo
                    </span>
                  )
                )}

                <div className="mb-2 flex h-16 w-full items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 text-2xl dark:from-slate-700 dark:to-slate-800">
                  🛍️
                </div>

                <p className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-slate-800 dark:text-white">
                  {producto.nombre}
                </p>
                <p className="mb-2 truncate text-xs text-slate-400 dark:text-slate-500">
                  {producto.codigo_barras ?? 'Sin código'}
                </p>

                <div className="mt-auto flex items-center justify-between">
                  <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                    S/ {producto.precio_venta.toFixed(2)}
                  </span>
                  <span className="text-xs text-slate-400">
                    {producto.es_perecible ? 'Vigente' : 'Stock'}: {stockVendible}
                  </span>
                </div>

                <div
                  className={`mt-2 rounded-lg py-1.5 text-center text-xs font-semibold transition-colors duration-200 ${
                    sinStock
                      ? 'bg-slate-100 text-slate-400 dark:bg-slate-700'
                      : 'bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-500/10 dark:text-blue-400'
                  }`}
                >
                  {soloVencido ? 'Lote vencido' : sinStock ? 'Sin stock' : '+ Agregar'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
