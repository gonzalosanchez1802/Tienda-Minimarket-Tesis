import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';

interface ItemMenu {
  ruta: string;
  etiqueta: string;
  icono: string;
}

const MENU_ADMINISTRADOR: ItemMenu[] = [
  { ruta: '/dashboard', etiqueta: 'Dashboard', icono: '📊' },
  { ruta: '/productos', etiqueta: 'Inventario', icono: '📦' },
  { ruta: '/vencimientos', etiqueta: 'Vencimientos y Mermas', icono: '⏳' },
  { ruta: '/conteos', etiqueta: 'Conteo Físico (IRA)', icono: '📋' },
  { ruta: '/kardex', etiqueta: 'Kardex', icono: '📑' },
  { ruta: '/reportes', etiqueta: 'Reportes', icono: '📈' },
  { ruta: '/compras', etiqueta: 'Ingreso de Mercadería', icono: '🚚' },
  { ruta: '/proveedores', etiqueta: 'Proveedores', icono: '🏭' },
  { ruta: '/ventas', etiqueta: 'Punto de Venta', icono: '🛒' },
  { ruta: '/historial-ventas', etiqueta: 'Historial de Ventas', icono: '🧾' },
  { ruta: '/usuarios', etiqueta: 'Usuarios', icono: '👤' },
  { ruta: '/ajustes', etiqueta: 'Ajustes', icono: '⚙️' },
];

const MENU_CAJERO: ItemMenu[] = [
  { ruta: '/ventas', etiqueta: 'Punto de Venta', icono: '🛒' },
  { ruta: '/historial-ventas', etiqueta: 'Mis Ventas', icono: '🧾' },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { modoOscuro, alternarTema } = useTheme();

  const itemsVisibles = user?.rol === 'Administrador' ? MENU_ADMINISTRADOR : MENU_CAJERO;
  const inicial = user?.nombre_completo?.charAt(0)?.toUpperCase() ?? '?';

  return (
    <div className="flex h-screen bg-slate-50 transition-colors duration-300 dark:bg-slate-950">
      <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-5 dark:border-slate-800">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
            B
          </div>
          <h1 className="text-base font-bold text-slate-800 dark:text-white">Bodega ERP</h1>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {itemsVisibles.map((item) => (
            <NavLink
              key={item.ruta}
              to={item.ruta}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                }`
              }
            >
              <span aria-hidden>{item.icono}</span>
              {item.etiqueta}
            </NavLink>
          ))}
        </nav>

        {/* Toggle de modo oscuro, justo encima del perfil */}
        <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center justify-between rounded-xl px-2 py-1.5">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              <span aria-hidden>{modoOscuro ? '🌙' : '☀️'}</span>
              Modo oscuro
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={modoOscuro}
              onClick={alternarTema}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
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

        <div className="border-t border-slate-200 px-4 py-4 dark:border-slate-800">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 text-sm font-semibold text-white">
              {inicial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-800 dark:text-white">
                {user?.nombre_completo}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">{user?.rol}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}