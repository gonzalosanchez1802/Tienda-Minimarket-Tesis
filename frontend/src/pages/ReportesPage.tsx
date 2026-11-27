import { useEffect, useState } from 'react';
import { reportesService } from '../services/reportesService';
import { exportarExcel } from '../utils/exportarExcel';
import { extraerMensajeError } from '../utils/extraerMensajeError';
import type {
  OperacionDiariaItem,
  ReporteIndicadores,
  ReporteInventarioValorizado,
} from '../types/reportes.types';

type TabReporte = 'indicadores' | 'valorizado' | 'operaciones';

export function ReportesPage() {
  const [tab, setTab] = useState<TabReporte>('indicadores');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const [indicadores, setIndicadores] = useState<ReporteIndicadores | null>(null);
  const [valorizado, setValorizado] = useState<ReporteInventarioValorizado | null>(null);
  const [operaciones, setOperaciones] = useState<OperacionDiariaItem[]>([]);

  const cargarReportes = async (filtroDesde?: string, filtroHasta?: string) => {
    setCargando(true);
    setError(null);
    const params = {
      desde: filtroDesde || undefined,
      hasta: filtroHasta || undefined,
    };

    try {
      const [indData, valData, opData] = await Promise.all([
        reportesService.getIndicadores(params),
        reportesService.getInventarioValorizado(),
        reportesService.getOperacionesDiarias(params),
      ]);
      setIndicadores(indData);
      setValorizado(valData);
      setOperaciones(opData);
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudieron cargar los reportes'));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarReportes();
  }, []);

  const handleFiltrar = () => {
    cargarReportes(desde, hasta);
  };

  const handleLimpiar = () => {
    setDesde('');
    setHasta('');
    cargarReportes();
  };

  const handleExportar = () => {
    if (tab === 'indicadores' && indicadores) {
      const filas = indicadores.ipp.detalle_por_producto.map((d) => ({
        Producto: d.producto,
        Categoría: d.categoria ?? 'Sin categoría',
        'Unidades caducadas': d.unidades,
        'Pérdida (S/)': d.perdida,
      }));
      exportarExcel(filas, 'reporte_perdidas_ipp', 'IPP');
    } else if (tab === 'valorizado' && valorizado) {
      const filas = valorizado.items.map((item) => ({
        Producto: item.nombre,
        Categoría: item.categoria ?? 'Sin categoría',
        Perecible: item.es_perecible ? 'Sí' : 'No',
        'Stock actual': item.stock_actual,
        'Costo unitario (estudio/compra)': item.costo_unitario,
        'Valor total (S/)': item.valor,
      }));
      exportarExcel(filas, 'inventario_valorizado', 'Valorizacion');
    } else if (tab === 'operaciones') {
      const filas = operaciones.map((op) => ({
        Fecha: op.fecha,
        Compras: op.compras,
        'Lotes entrada': op.lotes_entrada,
        Ventas: op.ventas,
        'Líneas salida': op.lineas_salida,
        Mermas: op.mermas,
        Conteos: op.conteos,
        'Total operaciones': op.total_operaciones,
      }));
      exportarExcel(filas, 'operaciones_diarias_crs', 'Operaciones');
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Reportes e Indicadores
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Medición y seguimiento de IRA, IPP, inventario valorizado y operaciones diarias (CRS)
          </p>
        </div>

        <button
          onClick={handleExportar}
          disabled={cargando}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 disabled:opacity-50"
        >
          📊 Exportar pestaña a Excel
        </button>
      </div>

      {/* Filtro de fechas + Tabs */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-wrap rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
          {[
            { id: 'indicadores', label: 'Indicadores (IRA / IPP)' },
            { id: 'valorizado', label: 'Inventario valorizado' },
            { id: 'operaciones', label: 'Operaciones diarias (CRS)' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as TabReporte)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                tab === item.id
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <span className="text-xs text-slate-400">a</span>
          <input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            onClick={handleFiltrar}
            className="rounded-xl bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Aplicar
          </button>
          {(desde || hasta) && (
            <button
              onClick={handleLimpiar}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </div>
      )}

      {tab === 'indicadores' && indicadores && (
        <div className="space-y-6">
          {/* Tarjetas principales IRA e IPP */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-500/30 dark:bg-blue-500/10">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
                IRA (Último conteo)
              </p>
              <p className="mt-1 text-3xl font-bold text-blue-900 dark:text-blue-200">
                {indicadores.ira.ultimo_ira_porcentaje !== null
                  ? `${indicadores.ira.ultimo_ira_porcentaje.toFixed(2)}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-blue-700/80 dark:text-blue-300/80">
                {indicadores.ira.ultimo_conteo
                  ? `${indicadores.ira.ultimo_conteo.exactos} de ${indicadores.ira.ultimo_conteo.items} ítems exactos`
                  : 'Sin conteos cerrados'}
              </p>
            </div>

            <div className="rounded-2xl border border-red-200 bg-red-50/70 p-5 dark:border-red-500/30 dark:bg-red-500/10">
              <p className="text-xs font-semibold uppercase tracking-wide text-red-700 dark:text-red-400">
                IPP (Pérdidas caducidad)
              </p>
              <p className="mt-1 text-3xl font-bold text-red-900 dark:text-red-200">
                {indicadores.ipp.ipp_porcentaje.toFixed(2)}%
              </p>
              <p className="mt-1 text-xs text-red-700/80 dark:text-red-300/80">
                {indicadores.ipp.unidades_caducadas} unidad(es) en {indicadores.ipp.total_retiros}{' '}
                retiro(s)
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Costo pérdidas caducidad
              </p>
              <p className="mt-1 text-3xl font-bold text-slate-800 dark:text-white">
                S/ {indicadores.ipp.costo_perdidas_caducidad.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-slate-400">Numerador oficial del IPP</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Inventario valorizado
              </p>
              <p className="mt-1 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                S/ {indicadores.ipp.valor_inventario.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-slate-400">Denominador IPP (costo estudio/compra)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Pérdidas por producto */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-700">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Detalle de pérdidas por caducidad (IPP)
                </h2>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Producto</th>
                    <th className="px-5 py-3 font-medium">Categoría</th>
                    <th className="px-5 py-3 text-right font-medium">Unidades</th>
                    <th className="px-5 py-3 text-right font-medium">Pérdida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {indicadores.ipp.detalle_por_producto.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                        Sin pérdidas por caducidad en este periodo.
                      </td>
                    </tr>
                  )}
                  {indicadores.ipp.detalle_por_producto.map((d, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                      <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                        {d.producto}
                      </td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                        {d.categoria ?? '—'}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-700 dark:text-slate-300">
                        {d.unidades}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-red-600 dark:text-red-400">
                        S/ {d.perdida.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Historial de conteos cerrados */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-700">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Historial de auditorías cerradas (IRA)
                </h2>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Conteo</th>
                    <th className="px-5 py-3 font-medium">Tipo</th>
                    <th className="px-5 py-3 font-medium">Cierre</th>
                    <th className="px-5 py-3 text-right font-medium">Exactos</th>
                    <th className="px-5 py-3 text-right font-medium">IRA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {indicadores.ira.historial_cerrados.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                        Todavía no hay conteos físicos cerrados.
                      </td>
                    </tr>
                  )}
                  {indicadores.ira.historial_cerrados.map((c) => (
                    <tr key={c.id_conteo} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                      <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                        #{c.id_conteo}
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{c.tipo}</td>
                      <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                        {new Date(c.fecha_cierre).toLocaleDateString('es-PE')}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-700 dark:text-slate-300">
                        {c.exactos} / {c.items}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-blue-600 dark:text-blue-400">
                        {c.ira_porcentaje !== null ? `${c.ira_porcentaje.toFixed(2)}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'valorizado' && valorizado && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-6 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm dark:border-slate-700 dark:bg-slate-800">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Productos activos: </span>
              <span className="font-bold text-slate-800 dark:text-white">
                {valorizado.total_productos}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Total unidades: </span>
              <span className="font-bold text-slate-800 dark:text-white">
                {valorizado.total_unidades}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Valor total almacén: </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                S/ {valorizado.valor_total.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Producto</th>
                  <th className="px-5 py-3 font-medium">Categoría</th>
                  <th className="px-5 py-3 text-right font-medium">Stock</th>
                  <th className="px-5 py-3 text-right font-medium">Costo unit.</th>
                  <th className="px-5 py-3 text-right font-medium">Valor (S/)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {valorizado.items.map((item) => (
                  <tr
                    key={item.id_producto}
                    className="hover:bg-slate-50 dark:hover:bg-slate-900/40"
                  >
                    <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                      {item.nombre}
                      {item.es_perecible && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                          Perecible
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                      {item.categoria ?? '—'}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-700 dark:text-slate-300">
                      {item.stock_actual}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-500 dark:text-slate-400">
                      S/ {item.costo_unitario.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                      S/ {item.valor.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'operaciones' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-5 py-3 text-right font-medium">Compras</th>
                <th className="px-5 py-3 text-right font-medium">Lotes entrada</th>
                <th className="px-5 py-3 text-right font-medium">Ventas</th>
                <th className="px-5 py-3 text-right font-medium">Líneas salida</th>
                <th className="px-5 py-3 text-right font-medium">Mermas</th>
                <th className="px-5 py-3 text-right font-medium">Conteos</th>
                <th className="px-5 py-3 text-right font-medium">Total op.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {operaciones.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                    No hay operaciones registradas en el rango seleccionado.
                  </td>
                </tr>
              )}
              {operaciones.map((op) => (
                <tr key={op.fecha} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                  <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                    {op.fecha}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300">
                    {op.compras}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-500 dark:text-slate-400">
                    {op.lotes_entrada}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300">
                    {op.ventas}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-500 dark:text-slate-400">
                    {op.lineas_salida}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300">
                    {op.mermas}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300">
                    {op.conteos}
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-blue-600 dark:text-blue-400">
                    {op.total_operaciones}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
