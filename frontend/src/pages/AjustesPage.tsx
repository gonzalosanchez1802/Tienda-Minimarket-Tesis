import { useEffect, useState, type FormEvent } from 'react';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';
import { loteService } from '../services/loteService';
import { extraerMensajeError } from '../utils/extraerMensajeError';

export function AjustesPage() {
  const { modoOscuro, alternarTema } = useTheme();
  const { user } = useAuth();
  const esAdmin = user?.rol === 'Administrador';

  const [umbral, setUmbral] = useState<number>(15);
  const [cargandoUmbral, setCargandoUmbral] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!esAdmin) return;
    setCargandoUmbral(true);
    loteService
      .getUmbral()
      .then((res) => setUmbral(res.valor))
      .catch(() => {})
      .finally(() => setCargandoUmbral(false));
  }, [esAdmin]);

  const handleGuardarUmbral = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje(null);
    setError(null);

    try {
      const actualizado = await loteService.updateUmbral(umbral);
      setUmbral(actualizado.valor);
      setMensaje(`Umbral actualizado a ${actualizado.valor} días.`);
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo actualizar el umbral'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Ajustes</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Preferencias de apariencia y parámetros de alertas de caducidad
        </p>
      </div>

      <div className="max-w-lg space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg dark:bg-slate-700">
                {modoOscuro ? '🌙' : '☀️'}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-white">Modo oscuro</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  Cambia la apariencia de todo el sistema
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={modoOscuro}
              onClick={alternarTema}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 ${
                modoOscuro ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <span
                className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-300 ${
                  modoOscuro ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {esAdmin && (
          <form
            onSubmit={handleGuardarUmbral}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 dark:border-slate-700 dark:bg-slate-800"
          >
            <h2 className="text-sm font-semibold text-slate-800 dark:text-white">
              Umbral de alerta de caducidad
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Días antes de la fecha de caducidad en que un lote pasa a estado &quot;Por vencer&quot;.
            </p>

            <div className="mt-4 flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={365}
                required
                disabled={cargandoUmbral}
                value={umbral}
                onChange={(e) => setUmbral(Number(e.target.value))}
                className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <span className="text-sm text-slate-500 dark:text-slate-400">días</span>
              <button
                type="submit"
                disabled={cargandoUmbral || guardando}
                className="ml-auto rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Guardar umbral'}
              </button>
            </div>

            {mensaje && (
              <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {mensaje}
              </p>
            )}
            {error && (
              <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
