import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { conteoService } from '../services/conteoService';
import { categoriaService } from '../services/categoriaService';
import { exportarExcel } from '../utils/exportarExcel';
import { extraerMensajeError } from '../utils/extraerMensajeError';
import type { Categoria } from '../types/categoria.types';
import type {
  Conteo,
  ConteoResumen,
  ResultadoCierreConteo,
  TipoConteo,
} from '../types/conteo.types';

export function ConteosPage() {
  const [resumenes, setResumenes] = useState<ConteoResumen[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal abrir nuevo conteo
  const [modalAbrir, setModalAbrir] = useState(false);
  const [tipoNuevo, setTipoNuevo] = useState<TipoConteo>('Completo');
  const [idCategoriaNuevo, setIdCategoriaNuevo] = useState<number | ''>('');
  const [observacionNuevo, setObservacionNuevo] = useState('');
  const [abriendo, setAbriendo] = useState(false);

  // Vista de detalle de un conteo
  const [conteoActivo, setConteoActivo] = useState<Conteo | null>(null);
  const [cantidadesEditadas, setCantidadesEditadas] = useState<Record<number, string>>({});
  const [busquedaDetalle, setBusquedaDetalle] = useState('');
  const [filtroDetalle, setFiltroDetalle] = useState<'todos' | 'pendientes' | 'diferencias'>('todos');
  const [guardando, setGuardando] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [resultadoCierre, setResultadoCierre] = useState<ResultadoCierreConteo | null>(null);

  const cargarListado = async () => {
    setCargando(true);
    try {
      const data = await conteoService.getAll();
      setResumenes(data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarListado();
    categoriaService.getAll().then(setCategorias).catch(() => setCategorias([]));
  }, []);

  const conteoAbiertoExistente = useMemo(
    () => resumenes.find((r) => r.estado === 'Abierto') ?? null,
    [resumenes],
  );

  const inicializarEdicion = (conteo: Conteo) => {
    const mapa: Record<number, string> = {};
    for (const det of conteo.detalles) {
      mapa[det.id_producto] = det.stock_fisico !== null ? String(det.stock_fisico) : '';
    }
    setCantidadesEditadas(mapa);
  };

  const abrirDetalle = async (idConteo: number) => {
    setError(null);
    setMensajeExito(null);
    setResultadoCierre(null);
    setBusquedaDetalle('');
    setFiltroDetalle('todos');
    try {
      const conteo = await conteoService.getOne(idConteo);
      setConteoActivo(conteo);
      inicializarEdicion(conteo);
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo cargar el detalle del conteo'));
    }
  };

  const handleAbrirConteo = async (e: FormEvent) => {
    e.preventDefault();
    setAbriendo(true);
    setError(null);

    try {
      const conteo = await conteoService.abrir({
        tipo: tipoNuevo,
        id_categoria: tipoNuevo === 'Parcial' && idCategoriaNuevo ? Number(idCategoriaNuevo) : undefined,
        observacion: observacionNuevo.trim() || undefined,
      });
      setModalAbrir(false);
      setObservacionNuevo('');
      setConteoActivo(conteo);
      inicializarEdicion(conteo);
      await cargarListado();
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo abrir el conteo'));
    } finally {
      setAbriendo(false);
    }
  };

  const construirItemsParaGuardar = () => {
    if (!conteoActivo) return [];
    const items: Array<{ id_producto: number; stock_fisico: number }> = [];

    for (const det of conteoActivo.detalles) {
      const valStr = (cantidadesEditadas[det.id_producto] ?? '').trim();
      if (valStr === '') continue;
      const num = Number(valStr);
      if (!isNaN(num) && num >= 0) {
        items.push({ id_producto: det.id_producto, stock_fisico: num });
      }
    }
    return items;
  };

  const handleGuardarAvance = async () => {
    if (!conteoActivo) return;
    const items = construirItemsParaGuardar();
    if (items.length === 0) {
      setError('Ingresa al menos una cantidad física antes de guardar.');
      return;
    }

    setGuardando(true);
    setError(null);
    setMensajeExito(null);

    try {
      const actualizado = await conteoService.registrarCantidades(conteoActivo.id_conteo, { items });
      setConteoActivo(actualizado);
      inicializarEdicion(actualizado);
      setMensajeExito(`Avance guardado (${items.length} ítem(s) registrados).`);
      await cargarListado();
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo guardar el avance'));
    } finally {
      setGuardando(false);
    }
  };

  const handleCerrarConteo = async () => {
    if (!conteoActivo) return;

    const items = construirItemsParaGuardar();
    const totalItems = conteoActivo.detalles.length;
    if (items.length < totalItems) {
      setError(
        `Faltan ${totalItems - items.length} ítem(s) por contar. Debes registrar el stock físico de todos los productos antes de cerrar.`,
      );
      return;
    }

    const confirmado = window.confirm(
      `¿Cerrar el conteo #${conteoActivo.id_conteo} y calcular el IRA definitivo? Ya no podrás editar las cantidades.`,
    );
    if (!confirmado) return;

    setCerrando(true);
    setError(null);
    setMensajeExito(null);

    try {
      await conteoService.registrarCantidades(conteoActivo.id_conteo, { items });
      const res = await conteoService.cerrar(conteoActivo.id_conteo);
      setResultadoCierre(res);
      const actualizado = await conteoService.getOne(conteoActivo.id_conteo);
      setConteoActivo(actualizado);
      inicializarEdicion(actualizado);
      await cargarListado();
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo cerrar el conteo'));
    } finally {
      setCerrando(false);
    }
  };

  const detallesFiltrados = useMemo(() => {
    if (!conteoActivo) return [];
    const q = busquedaDetalle.trim().toLowerCase();

    return conteoActivo.detalles.filter((det) => {
      const nombre = det.producto?.nombre?.toLowerCase() ?? '';
      const codigo = det.producto?.codigo_barras?.toLowerCase() ?? '';
      if (q && !nombre.includes(q) && !codigo.includes(q)) return false;

      const valStr = (cantidadesEditadas[det.id_producto] ?? '').trim();
      const fisicoNum = valStr === '' ? null : Number(valStr);

      if (filtroDetalle === 'pendientes') return fisicoNum === null;
      if (filtroDetalle === 'diferencias') {
        return fisicoNum !== null && fisicoNum !== det.stock_logico;
      }
      return true;
    });
  }, [conteoActivo, busquedaDetalle, filtroDetalle, cantidadesEditadas]);

  const metricasDetalle = useMemo(() => {
    if (!conteoActivo) {
      return { total: 0, contados: 0, exactos: 0, ira: null as number | null };
    }
    const total = conteoActivo.detalles.length;
    let contados = 0;
    let exactos = 0;

    for (const det of conteoActivo.detalles) {
      const valStr = (cantidadesEditadas[det.id_producto] ?? '').trim();
      if (valStr !== '') {
        const num = Number(valStr);
        if (!isNaN(num)) {
          contados++;
          if (num === det.stock_logico) exactos++;
        }
      }
    }

    const ira = contados > 0 ? Number(((exactos / contados) * 100).toFixed(2)) : null;
    return { total, contados, exactos, ira };
  }, [conteoActivo, cantidadesEditadas]);

  const handleExportarDetalle = () => {
    if (!conteoActivo) return;
    const filas = conteoActivo.detalles.map((det) => ({
      Producto: det.producto?.nombre ?? `#${det.id_producto}`,
      Categoría: det.producto?.categoria?.nombre ?? 'Sin categoría',
      Código: det.producto?.codigo_barras ?? '',
      'Stock lógico (corte)': det.stock_logico,
      'Stock físico': det.stock_fisico ?? '',
      Diferencia: det.diferencia ?? '',
      Exacto: det.exacto === null ? 'Pendiente' : det.exacto ? 'Sí' : 'No',
      'Movimiento posterior': det.movimiento_posterior ? 'Sí (recontar)' : 'No',
    }));
    exportarExcel(filas, `conteo_${conteoActivo.id_conteo}`, 'Conteo');
  };

  if (conteoActivo) {
    const esAbierto = conteoActivo.estado === 'Abierto';

    return (
      <div className="p-6 md:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={() => {
                setConteoActivo(null);
                setError(null);
                setMensajeExito(null);
              }}
              className="mb-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              ← Volver al historial de conteos
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                Conteo #{conteoActivo.id_conteo} ({conteoActivo.tipo})
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  esAbierto
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                }`}
              >
                {conteoActivo.estado}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hora de corte: {new Date(conteoActivo.fecha_corte).toLocaleString('es-PE')}
              {conteoActivo.observacion ? ` · ${conteoActivo.observacion}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportarDetalle}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              📊 Exportar Excel
            </button>

            {esAbierto && (
              <>
                <button
                  onClick={handleGuardarAvance}
                  disabled={guardando || cerrando}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {guardando ? 'Guardando...' : 'Guardar avance'}
                </button>
                <button
                  onClick={handleCerrarConteo}
                  disabled={guardando || cerrando}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {cerrando ? 'Cerrando...' : 'Cerrar conteo y calcular IRA'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* KPIs del conteo */}
        <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Ítems auditados</p>
            <p className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">
              {metricasDetalle.contados} / {metricasDetalle.total}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Ítems exactos</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {metricasDetalle.exactos}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Con diferencia</p>
            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {metricasDetalle.contados - metricasDetalle.exactos}
            </p>
          </div>
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-500/30 dark:bg-blue-500/10">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              IRA {esAbierto ? '(preliminar)' : '(final)'}
            </p>
            <p className="mt-1 text-2xl font-bold text-blue-800 dark:text-blue-300">
              {metricasDetalle.ira !== null ? `${metricasDetalle.ira.toFixed(2)}%` : '—'}
            </p>
          </div>
        </div>

        {resultadoCierre && (
          <div className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
            Conteo cerrado correctamente. <strong>IRA final: {resultadoCierre.ira_porcentaje.toFixed(2)}%</strong>{' '}
            ({resultadoCierre.items_exactos} de {resultadoCierre.items_auditados} ítems exactos).
            {resultadoCierre.con_movimiento_posterior > 0 &&
              ` Atención: ${resultadoCierre.con_movimiento_posterior} producto(s) tuvieron ventas/compras después de la hora de corte.`}
          </div>
        )}

        {mensajeExito && (
          <div className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
            {mensajeExito}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Filtros de tabla */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
            {[
              { valor: 'todos', etiqueta: 'Todos' },
              { valor: 'pendientes', etiqueta: 'Pendientes' },
              { valor: 'diferencias', etiqueta: 'Con diferencia' },
            ].map((op) => (
              <button
                key={op.valor}
                onClick={() => setFiltroDetalle(op.valor as typeof filtroDetalle)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filtroDetalle === op.valor
                    ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                {op.etiqueta}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Filtrar producto o código..."
            value={busquedaDetalle}
            onChange={(e) => setBusquedaDetalle(e.target.value)}
            className="w-full max-w-sm rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Producto</th>
                <th className="px-5 py-3 font-medium">Categoría</th>
                <th className="px-5 py-3 text-right font-medium">Stock lógico</th>
                <th className="px-5 py-3 text-right font-medium">Stock físico</th>
                <th className="px-5 py-3 text-right font-medium">Diferencia</th>
                <th className="px-5 py-3 font-medium">Resultado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {detallesFiltrados.map((det) => {
                const valStr = cantidadesEditadas[det.id_producto] ?? '';
                const num = valStr.trim() === '' ? null : Number(valStr);
                const dif = num !== null && !isNaN(num) ? Number((num - det.stock_logico).toFixed(2)) : null;

                return (
                  <tr
                    key={det.id_detalle_conteo}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/40"
                  >
                    <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                      <div>{det.producto?.nombre ?? `#${det.id_producto}`}</div>
                      {det.producto?.codigo_barras && (
                        <div className="text-xs text-slate-400">{det.producto.codigo_barras}</div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                      {det.producto?.categoria?.nombre ?? '—'}
                    </td>
                    <td className="px-5 py-3 text-right font-medium text-slate-700 dark:text-slate-300">
                      {det.stock_logico}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {esAbierto ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="—"
                          value={valStr}
                          onChange={(e) =>
                            setCantidadesEditadas((prev) => ({
                              ...prev,
                              [det.id_producto]: e.target.value,
                            }))
                          }
                          className="w-24 rounded-lg border border-slate-300 px-2.5 py-1 text-right text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      ) : (
                        <span className="font-semibold text-slate-800 dark:text-white">
                          {det.stock_fisico ?? '—'}
                        </span>
                      )}
                    </td>
                    <td
                      className={`px-5 py-3 text-right font-semibold ${
                        dif === null
                          ? 'text-slate-400'
                          : dif === 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {dif === null ? '—' : dif > 0 ? `+${dif}` : dif}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {dif === null ? (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500 dark:bg-slate-700 dark:text-slate-400">
                            Pendiente
                          </span>
                        ) : dif === 0 ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                            Exacto
                          </span>
                        ) : (
                          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700 dark:bg-red-500/10 dark:text-red-400">
                            {dif > 0 ? 'Sobrante' : 'Faltante'}
                          </span>
                        )}
                        {det.movimiento_posterior && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                            Mov. post-corte
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Conteo Físico e IRA
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Auditorías físicas sin bloquear ventas y cálculo del Índice de Registro de Almacén (IRA)
          </p>
        </div>

        <button
          onClick={() => {
            setError(null);
            setModalAbrir(true);
          }}
          disabled={conteoAbiertoExistente !== null}
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Abrir conteo físico
        </button>
      </div>

      {conteoAbiertoExistente && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Hay un conteo {conteoAbiertoExistente.tipo.toLowerCase()} en curso (#
              {conteoAbiertoExistente.id_conteo})
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Avance: {conteoAbiertoExistente.contados} de {conteoAbiertoExistente.items} ítems
              contados
            </p>
          </div>
          <button
            onClick={() => abrirDetalle(conteoAbiertoExistente.id_conteo)}
            className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            Continuar conteo
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3 font-medium">ID</th>
              <th className="px-5 py-3 font-medium">Tipo</th>
              <th className="px-5 py-3 font-medium">Estado</th>
              <th className="px-5 py-3 font-medium">Fecha corte</th>
              <th className="px-5 py-3 font-medium">Fecha cierre</th>
              <th className="px-5 py-3 text-right font-medium">Contados</th>
              <th className="px-5 py-3 text-right font-medium">Exactos</th>
              <th className="px-5 py-3 text-right font-medium">IRA (%)</th>
              <th className="px-5 py-3 text-right font-medium">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {cargando && (
              <tr>
                <td colSpan={9} className="px-5 py-8 text-center text-slate-400">
                  Cargando conteos...
                </td>
              </tr>
            )}
            {!cargando && resumenes.length === 0 && (
              <tr>
                <td colSpan={9} className="px-5 py-8 text-center text-slate-400">
                  Aún no hay conteos físicos registrados.
                </td>
              </tr>
            )}
            {resumenes.map((c) => (
              <tr
                key={c.id_conteo}
                className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/40"
              >
                <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                  #{c.id_conteo}
                </td>
                <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{c.tipo}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      c.estado === 'Abierto'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                    }`}
                  >
                    {c.estado}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {new Date(c.fecha_corte).toLocaleString('es-PE')}
                </td>
                <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {c.fecha_cierre ? new Date(c.fecha_cierre).toLocaleString('es-PE') : '—'}
                </td>
                <td className="px-5 py-3 text-right text-slate-700 dark:text-slate-300">
                  {c.contados} / {c.items}
                </td>
                <td className="px-5 py-3 text-right text-slate-700 dark:text-slate-300">
                  {c.exactos}
                </td>
                <td className="px-5 py-3 text-right font-bold text-blue-600 dark:text-blue-400">
                  {c.ira_porcentaje !== null ? `${c.ira_porcentaje.toFixed(2)}%` : '—'}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => abrirDetalle(c.id_conteo)}
                    className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {c.estado === 'Abierto' ? 'Continuar' : 'Ver detalle'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Abrir Conteo */}
      {modalAbrir && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
            <h2 className="mb-1 text-lg font-semibold text-slate-800 dark:text-white">
              Abrir conteo físico
            </h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Congela el stock lógico actual como línea base de la auditoría
            </p>

            <form onSubmit={handleAbrirConteo} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                  Tipo de conteo
                </label>
                <select
                  value={tipoNuevo}
                  onChange={(e) => setTipoNuevo(e.target.value as TipoConteo)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="Completo">Completo (todos los productos activos)</option>
                  <option value="Parcial">Parcial (una categoría específica)</option>
                </select>
              </div>

              {tipoNuevo === 'Parcial' && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                    Categoría
                  </label>
                  <select
                    required
                    value={idCategoriaNuevo}
                    onChange={(e) =>
                      setIdCategoriaNuevo(e.target.value ? Number(e.target.value) : '')
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="">Selecciona una categoría</option>
                    {categorias.map((cat) => (
                      <option key={cat.id_categoria} value={cat.id_categoria}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                  Observación (opcional)
                </label>
                <input
                  type="text"
                  maxLength={200}
                  placeholder="Ej. Cierre mensual o verificación de lácteos"
                  value={observacionNuevo}
                  onChange={(e) => setObservacionNuevo(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalAbrir(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={abriendo}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-50"
                >
                  {abriendo ? 'Abriendo...' : 'Iniciar conteo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
