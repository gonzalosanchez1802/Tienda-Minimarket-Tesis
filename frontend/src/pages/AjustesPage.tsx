import { useTheme } from '../hooks/useTheme';

export function AjustesPage() {
  const { modoOscuro, alternarTema } = useTheme();

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Ajustes</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Preferencias de apariencia del sistema
        </p>
      </div>

      <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 dark:border-slate-700 dark:bg-slate-800">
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
    </div>
  );
}