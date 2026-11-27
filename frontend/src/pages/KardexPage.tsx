import { useEffect, useState } from 'react';
import { kardexService } from '../services/kardexService';
import { productoService } from '../services/productoService';
import { exportarExcel } from '../utils/exportarExcel';
import { extraerMensajeError } from '../utils/extraerMensajeError';
import type { Producto } from '../types/producto.types';
import type { MovimientoInventario, TipoMovimiento } from '../types/kardex.types';

const ESTILOS_TIPO: Record<TipoMovimiento, string> = {
  Entrada: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  Salida: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  Merma: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400',
  Ajuste: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  'Stock inicial': 'bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400',
};

export function KardexPage() {
  const [movimientos, setMovimientos] = useState<MovimientoInventario[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [idProducto, setIdProducto] = useState<number | ''>('');
  const [tipo, setTipo] = useState<TipoMovimiento | ''>('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const cargarMovimientos = async (filtros?: {
    id_producto?: number;
    tipo?: TipoMovimiento;
    desde?: string;
    hasta?: string;
  }) => {
    setCargando(true);
    setError(null);
    try {
      const data = await kardexService.getAll({ ...filtros, limit: 300 });
      setMovimientos(data);
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo cargar el kardex'));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    productoService.getAll({ estado: 'todos' }).then(setProductos).catch(() => {});
    cargarMovimientos();
  }, []);

  const aplicarFiltros = () => {
    cargarMovimientos({
      id_producto: idProducto ? Number(idProducto) : undefined,
      tipo: tipo || undefined,
      desde: desde || undefined,
      hasta: hasta || undefined,
    });
  };

  const limpiarFiltros = () => {
    setIdProducto('');
    setTipo('');
    setDesde('');
    setHasta('');
    cargarMovimientos();
  };

  const handleExportar = () => {
    const filas = movimientos.map((m) => ({
      ID: m.id_movimiento,
      Fecha: new Date(m.fecha).toLocaleString('es-PE'),
      Producto: m.producto?.nombre ?? `#${m.id_producto}`,
      Tipo: m.tipo,
      Cantidad: m.cantidad,
      'Stock resultante': m.stock_resultante,
      Lote: m.id_lote ? `#${m.id_lote}` : '',
      'Caducidad lote': m.lote?.fecha_caducidad ?? '',
      Motivo: m.motivo ?? '',
      Referencia: m.referencia_tipo
        ? `${m.referencia_tipo} #${m.referencia_id ?? ''}`
        : '',
      Usuario: m.usuario?.nombre_completo ?? '',
    }));
    exportarExcel(filas, 'kardex_inventario', 'Kardex');
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Kardex de Inventario
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Trazabilidad histórica de entradas, salidas, mermas, ajustes y carga inicial
          </p>
        </div>

        <button
          onClick={handleExportar}
          disabled={cargando || movimientos.length === 0}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          📊 Exportar Excel
        </button>
      </div>

      {/* Filtros */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-700 dark:bg-slate-800">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Producto
          </label>
          <select
            value={idProducto}
            onChange={(e) => setIdProducto(e.target.value ? Number(e.target.value) : '')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="">Todos los productos</option>
            {productos.map((p) => (
              <option key={p.id_producto} value={p.id_producto}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Tipo de movimiento
          </label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoMovimiento | '')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="">Todos los tipos</option>
            <option value="Entrada">Entrada (Compras)</option>
            <option value="Salida">Salida (Ventas)</option>
            <option value="Merma">Merma (Retiros)</option>
            <option value="Stock inicial">Stock inicial</option>
            <option value="Ajuste">Ajuste</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Desde
          </label>
          <input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Hasta
          </label>
          <input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            onClick={aplicarFiltros}
            className="flex-1 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Filtrar
          </button>
          <button
            onClick={limpiarFiltros}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Limpiar
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3 font-medium">Fecha</th>
              <th className="px-5 py-3 font-medium">Producto</th>
              <th className="px-5 py-3 font-medium">Tipo</th>
              <th className="px-5 py-3 text-right font-medium">Cantidad</th>
              <th className="px-5 py-3 text-right font-medium">Stock result.</th>
              <th className="px-5 py-3 font-medium">Lote</th>
              <th className="px-5 py-3 font-medium">Motivo</th>
              <th className="px-5 py-3 font-medium">Responsable</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {cargando && (
              <tr>
                <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                  Cargando movimientos...
                </td>
              </tr>
            )}
            {!cargando && movimientos.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                  No se encontraron movimientos con los filtros seleccionados.
                </td>
              </tr>
            )}
            {movimientos.map((mov) => (
              <tr
                key={mov.id_movimiento}
                className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/40"
              >
                <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {new Date(mov.fecha).toLocaleString('es-PE')}
                </td>
                <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                  {mov.producto?.nombre ?? `#${mov.id_producto}`}
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS_TIPO[mov.tipo]}`}
                  >
                    {mov.tipo}
                  </span>
                </td>
                <td className="px-5 py-3 text-right font-semibold text-slate-700 dark:text-slate-200">
                  {mov.cantidad}
                </td>
                <td className="px-5 py-3 text-right font-bold text-slate-800 dark:text-white">
                  {mov.stock_resultante}
                </td>
                <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {mov.id_lote ? (
                    <div>
                      <span>Lote #{mov.id_lote}</span>
                      {mov.lote?.fecha_caducidad && (
                        <div className="text-[11px] text-slate-400">
                          Cad: {mov.lote.fecha_caducidad}
                        </div>
                      )}
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300">
                  {mov.motivo ?? '—'}
                </td>
                <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {mov.usuario?.nombre_completo ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
