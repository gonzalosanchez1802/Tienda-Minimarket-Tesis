import { useEffect, useMemo, useState } from 'react';
import { loteService } from '../services/loteService';
import { mermaService } from '../services/mermaService';
import { RegistrarMermaModal } from '../components/mermas/RegistrarMermaModal';
import { exportarExcel } from '../utils/exportarExcel';
import type { EstadoLote, LoteEstadoItem, ResumenAlertas } from '../types/lote.types';
import type { Merma, MotivoMerma } from '../types/merma.types';

type TabActiva = 'lotes' | 'mermas';

const ESTILOS_ESTADO: Record<EstadoLote, string> = {
  Vencido: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400',
  'Por vencer': 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  Vigente: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
};

const ESTILOS_MOTIVO: Record<MotivoMerma, string> = {
  Caducidad: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400',
  Deterioro: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  Otro: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};

function formatearDiasRestantes(dias: number): string {
  if (dias < 0) return `Vencido hace ${Math.abs(dias)} d`;
  if (dias === 0) return 'Vence hoy';
  return `En ${dias} d`;
}

export function VencimientosPage() {
  const [tab, setTab] = useState<TabActiva>('lotes');
  const [cargando, setCargando] = useState(true);

  const [resumen, setResumen] = useState<ResumenAlertas | null>(null);
  const [lotes, setLotes] = useState<LoteEstadoItem[]>([]);
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoLote | ''>('');
  const [busqueda, setBusqueda] = useState('');

  const [mermas, setMermas] = useState<Merma[]>([]);
  const [motivoFiltro, setMotivoFiltro] = useState<MotivoMerma | ''>('');

  const [loteSeleccionado, setLoteSeleccionado] = useState<LoteEstadoItem | null>(null);

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const [resumenData, lotesData, mermasData] = await Promise.all([
        loteService.getResumenAlertas(),
        loteService.getAlertas(),
        mermaService.getAll(),
      ]);
      setResumen(resumenData);
      setLotes(lotesData);
      setMermas(mermasData);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const lotesFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return lotes.filter((l) => {
      if (estadoFiltro && l.estado !== estadoFiltro) return false;
      if (q) {
        const matchProd = l.producto.toLowerCase().includes(q);
        const matchCat = (l.categoria ?? '').toLowerCase().includes(q);
        if (!matchProd && !matchCat) return false;
      }
      return true;
    });
  }, [lotes, estadoFiltro, busqueda]);

  const mermasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return mermas.filter((m) => {
      if (motivoFiltro && m.motivo !== motivoFiltro) return false;
      if (q && !(m.producto?.nombre ?? '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [mermas, motivoFiltro, busqueda]);

  const totalUnidadesMerma = useMemo(
    () => mermasFiltradas.reduce((acc, m) => acc + m.cantidad, 0),
    [mermasFiltradas],
  );
  const totalPerdidaMerma = useMemo(
    () => mermasFiltradas.reduce((acc, m) => acc + m.perdida, 0),
    [mermasFiltradas],
  );

  const handleExportar = () => {
    if (tab === 'lotes') {
      const filas = lotesFiltrados.map((l) => ({
        Lote: l.id_lote,
        Producto: l.producto,
        Categoría: l.categoria ?? 'Sin categoría',
        'Fecha caducidad': l.fecha_caducidad,
        'Días restantes': l.dias_restantes,
        Estado: l.estado,
        'Cantidad disponible': l.cantidad_disponible,
        'Costo unitario': l.costo_unitario,
        'Valor en riesgo': Number((l.cantidad_disponible * l.costo_unitario).toFixed(2)),
      }));
      exportarExcel(filas, 'semaforo_vencimientos', 'Vencimientos');
    } else {
      const filas = mermasFiltradas.map((m) => ({
        ID: m.id_merma,
        Fecha: new Date(m.fecha).toLocaleString('es-PE'),
        Producto: m.producto?.nombre ?? `#${m.id_producto}`,
        Lote: m.id_lote,
        Motivo: m.motivo,
        Cantidad: m.cantidad,
        'Costo unitario': m.costo_unitario,
        Pérdida: m.perdida,
        Usuario: m.usuario?.nombre_completo ?? `#${m.id_usuario}`,
        Observación: m.observacion ?? '',
      }));
      exportarExcel(filas, 'historial_mermas', 'Mermas');
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Vencimientos y Mermas
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Control de caducidad de lotes perecibles (umbral actual:{' '}
            {resumen?.umbral_alerta_dias ?? 15} días) y registro de retiros
          </p>
        </div>

        <button
          onClick={handleExportar}
          disabled={cargando || (tab === 'lotes' ? lotesFiltrados.length === 0 : mermasFiltradas.length === 0)}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          📊 Exportar Excel
        </button>
      </div>

      {/* Tarjetas de semáforo */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => {
            setTab('lotes');
            setEstadoFiltro((prev) => (prev === 'Vencido' ? '' : 'Vencido'));
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            estadoFiltro === 'Vencido'
              ? 'border-red-400 bg-red-50/70 ring-2 ring-red-400/40 dark:border-red-500/50 dark:bg-red-500/10'
              : 'border-slate-200 bg-white hover:border-red-300 dark:border-slate-700 dark:bg-slate-800'
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-red-600 dark:text-red-400">
            Vencidos
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">
            {resumen?.vencidos.lotes ?? 0} lote(s)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {resumen?.vencidos.unidades ?? 0} unidad(es) pendientes de retiro
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('lotes');
            setEstadoFiltro((prev) => (prev === 'Por vencer' ? '' : 'Por vencer'));
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            estadoFiltro === 'Por vencer'
              ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-400/40 dark:border-amber-500/50 dark:bg-amber-500/10'
              : 'border-slate-200 bg-white hover:border-amber-300 dark:border-slate-700 dark:bg-slate-800'
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
            Por vencer (≤ {resumen?.umbral_alerta_dias ?? 15} días)
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">
            {resumen?.por_vencer.lotes ?? 0} lote(s)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {resumen?.por_vencer.unidades ?? 0} unidad(es) en alerta temprana
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('lotes');
            setEstadoFiltro((prev) => (prev === 'Vigente' ? '' : 'Vigente'));
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            estadoFiltro === 'Vigente'
              ? 'border-emerald-400 bg-emerald-50/70 ring-2 ring-emerald-400/40 dark:border-emerald-500/50 dark:bg-emerald-500/10'
              : 'border-slate-200 bg-white hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-800'
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
            Vigentes
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">
            {resumen?.vigentes.lotes ?? 0} lote(s)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {resumen?.vigentes.unidades ?? 0} unidad(es) en buen estado
          </p>
        </button>
      </div>

      {/* Tabs + Filtros */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              onClick={() => setTab('lotes')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                tab === 'lotes'
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              Semáforo de lotes ({lotes.length})
            </button>
            <button
              onClick={() => setTab('mermas')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                tab === 'mermas'
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              Historial de mermas ({mermas.length})
            </button>
          </div>

          {tab === 'lotes' ? (
            <select
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value as EstadoLote | '')}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="">Todos los estados</option>
              <option value="Vencido">Solo Vencidos</option>
              <option value="Por vencer">Solo Por vencer</option>
              <option value="Vigente">Solo Vigentes</option>
            </select>
          ) : (
            <select
              value={motivoFiltro}
              onChange={(e) => setMotivoFiltro(e.target.value as MotivoMerma | '')}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="">Todos los motivos</option>
              <option value="Caducidad">Caducidad (IPP)</option>
              <option value="Deterioro">Deterioro</option>
              <option value="Otro">Otro</option>
            </select>
          )}
        </div>

        <input
          type="text"
          placeholder="Buscar por producto..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full max-w-sm rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>

      {tab === 'lotes' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Lote</th>
                <th className="px-5 py-3 font-medium">Producto</th>
                <th className="px-5 py-3 font-medium">Categoría</th>
                <th className="px-5 py-3 font-medium">Caducidad</th>
                <th className="px-5 py-3 font-medium">Plazo</th>
                <th className="px-5 py-3 text-right font-medium">Disponible</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {cargando && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                    Cargando lotes...
                  </td>
                </tr>
              )}
              {!cargando && lotesFiltrados.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                    No hay lotes con stock disponible para mostrar.
                  </td>
                </tr>
              )}
              {lotesFiltrados.map((lote) => (
                <tr
                  key={lote.id_lote}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/40"
                >
                  <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                    #{lote.id_lote}
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                    {lote.producto}
                  </td>
                  <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                    {lote.categoria ?? '—'}
                  </td>
                  <td className="px-5 py-3 text-slate-700 dark:text-slate-300">
                    {lote.fecha_caducidad}
                  </td>
                  <td className="px-5 py-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {formatearDiasRestantes(lote.dias_restantes)}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-slate-800 dark:text-white">
                    {lote.cantidad_disponible}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS_ESTADO[lote.estado]}`}
                    >
                      {lote.estado}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setLoteSeleccionado(lote)}
                      className="rounded-lg bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition-colors hover:bg-red-600 hover:text-white dark:bg-red-500/10 dark:text-red-400"
                    >
                      Retirar / Merma
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm dark:border-slate-700 dark:bg-slate-800">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Unidades retiradas: </span>
              <span className="font-bold text-slate-800 dark:text-white">
                {totalUnidadesMerma}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Pérdida valorizada: </span>
              <span className="font-bold text-red-600 dark:text-red-400">
                S/ {totalPerdidaMerma.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Fecha</th>
                  <th className="px-5 py-3 font-medium">Producto</th>
                  <th className="px-5 py-3 font-medium">Lote</th>
                  <th className="px-5 py-3 font-medium">Motivo</th>
                  <th className="px-5 py-3 text-right font-medium">Cantidad</th>
                  <th className="px-5 py-3 text-right font-medium">Costo unit.</th>
                  <th className="px-5 py-3 text-right font-medium">Pérdida</th>
                  <th className="px-5 py-3 font-medium">Responsable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {!cargando && mermasFiltradas.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                      No hay retiros o mermas registradas.
                    </td>
                  </tr>
                )}
                {mermasFiltradas.map((merma) => (
                  <tr
                    key={merma.id_merma}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/40"
                  >
                    <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                      {new Date(merma.fecha).toLocaleString('es-PE')}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                      {merma.producto?.nombre ?? `#${merma.id_producto}`}
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                      #{merma.id_lote}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS_MOTIVO[merma.motivo]}`}
                      >
                        {merma.motivo}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-slate-700 dark:text-slate-300">
                      {merma.cantidad}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-500 dark:text-slate-400">
                      S/ {merma.costo_unitario.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-red-600 dark:text-red-400">
                      S/ {merma.perdida.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                      {merma.usuario?.nombre_completo ?? `#${merma.id_usuario}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <RegistrarMermaModal
        isOpen={loteSeleccionado !== null}
        lote={loteSeleccionado}
        onClose={() => setLoteSeleccionado(null)}
        onSuccess={cargarTodo}
      />
    </div>
  );
}
