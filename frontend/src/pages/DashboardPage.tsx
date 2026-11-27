import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { productoService } from '../services/productoService';
import { ventaService } from '../services/ventaService';
import { compraService } from '../services/compraService';
import { usuarioService } from '../services/usuarioService';
import { reportesService } from '../services/reportesService';
import { useTheme } from '../hooks/useTheme';
import type { Producto } from '../types/producto.types';
import type { Venta } from '../types/venta.types';
import type { Compra } from '../types/compra.types';
import type { Usuario } from '../types/usuario.types';
import type { ReporteIndicadores } from '../types/reportes.types';

function esMismoDia(fechaIso: string, referencia: Date): boolean {
  const f = new Date(fechaIso);
  return (
    f.getFullYear() === referencia.getFullYear() &&
    f.getMonth() === referencia.getMonth() &&
    f.getDate() === referencia.getDate()
  );
}

function esMismoMes(fechaIso: string, referencia: Date): boolean {
  const f = new Date(fechaIso);
  return f.getFullYear() === referencia.getFullYear() && f.getMonth() === referencia.getMonth();
}

interface KpiCardProps {
  etiqueta: string;
  valor: string;
  detalle: string;
  acento: 'blue' | 'emerald' | 'amber' | 'rose' | 'violet';
}

function KpiCard({ etiqueta, valor, detalle, acento }: KpiCardProps) {
  const acentos: Record<typeof acento, string> = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    rose: 'from-rose-500 to-rose-600',
    violet: 'from-violet-500 to-violet-600',
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{etiqueta}</p>
        <span className={`h-2 w-2 rounded-full bg-gradient-to-br ${acentos[acento]}`} />
      </div>
      <p className="text-3xl font-bold text-slate-800 dark:text-white">{valor}</p>
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{detalle}</p>
    </div>
  );
}

// Tooltip propio: el de recharts por defecto no hereda las clases dark: de Tailwind,
// así que lo pintamos a mano para que combine con el resto del sistema.
function TooltipMoneda({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
      {label && <p className="mb-1 font-semibold text-slate-700 dark:text-slate-200">{label}</p>}
      {payload.map((entrada: any) => (
        <p key={entrada.dataKey} style={{ color: entrada.color }} className="font-medium">
          {entrada.name}: S/ {Number(entrada.value).toFixed(2)}
        </p>
      ))}
    </div>
  );
}

function TooltipTop5({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as { nombre: string; unidades: number; ingreso: number };
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-1 font-semibold text-slate-700 dark:text-slate-200">{d.nombre}</p>
      <p className="text-blue-600 dark:text-blue-400">{d.unidades} unidades vendidas</p>
      <p className="text-emerald-600 dark:text-emerald-400">S/ {d.ingreso.toFixed(2)} generados</p>
    </div>
  );
}

function TooltipInventario({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="font-semibold" style={{ color: d.payload.fill }}>
        {d.name}
      </p>
      <p className="text-slate-600 dark:text-slate-300">{d.value} producto(s)</p>
    </div>
  );
}

export function DashboardPage() {
  const { modoOscuro } = useTheme();

  const [productos, setProductos] = useState<Producto[]>([]);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [compras, setCompras] = useState<Compra[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [indicadores, setIndicadores] = useState<ReporteIndicadores | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      setCargando(true);
      try {
        const [productosData, ventasData, comprasData, usuariosData, indicadoresData] =
          await Promise.all([
            productoService.getAll({ estado: 'todos' }),
            ventaService.getAll(),
            compraService.getAll(),
            usuarioService.getAll(),
            reportesService.getIndicadores().catch(() => null),
          ]);
        setProductos(productosData);
        setVentas(ventasData);
        setCompras(comprasData);
        setUsuarios(usuariosData);
        setIndicadores(indicadoresData);
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  // Colores que sí responden al modo oscuro: recharts pinta SVG con props,
  // no con clases Tailwind, así que hay que calcularlos a mano según el tema activo.
  const colorEjes = modoOscuro ? '#94a3b8' : '#64748b';
  const colorGrid = modoOscuro ? '#334155' : '#e2e8f0';
  const colorLeyenda = modoOscuro ? '#cbd5e1' : '#475569';
  const colorFondoTarjeta = modoOscuro ? '#1e293b' : '#ffffff';

  const hoy = new Date();

  const ventasHoy = useMemo(
    () => ventas.filter((v) => esMismoDia(v.fecha, hoy)),
    [ventas], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const totalVentasHoy = ventasHoy.reduce((acc, v) => acc + v.total, 0);

  const productosActivos = productos.filter((p) => p.activo);
  const productosStockBajo = productosActivos.filter(
    (p) => p.stock_actual > 0 && p.stock_actual <= p.stock_minimo,
  );
  const productosAgotados = productosActivos.filter((p) => p.stock_actual <= 0);
  const usuariosActivos = usuarios.filter((u) => u.activo);

  const comprasDelMes = useMemo(
    () => compras.filter((c) => esMismoMes(c.fecha, hoy)),
    [compras], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const totalComprasDelMes = comprasDelMes.reduce((acc, c) => acc + c.total, 0);

  // Valorización a costo congelado del estudio (o precio de compra si no tiene)
  const valorizacionInventario = productosActivos.reduce(
    (acc, p) => acc + p.stock_actual * (p.costo_estudio ?? p.precio_compra),
    0,
  );

  // --- Gráfico 1: Ingresos vs. Egresos, últimos 7 días ---
  const flujoCaja7dias = useMemo(() => {
    const dias = Array.from({ length: 7 }, (_, i) => {
      const fecha = new Date();
      fecha.setDate(hoy.getDate() - (6 - i));
      return fecha;
    });

    return dias.map((fecha) => ({
      dia: fecha.toLocaleDateString('es-PE', { weekday: 'short' }),
      Ingresos: ventas.filter((v) => esMismoDia(v.fecha, fecha)).reduce((acc, v) => acc + v.total, 0),
      Egresos: compras.filter((c) => esMismoDia(c.fecha, fecha)).reduce((acc, c) => acc + c.total, 0),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ventas, compras]);

  const totalIngresos7dias = flujoCaja7dias.reduce((acc, d) => acc + d.Ingresos, 0);
  const totalEgresos7dias = flujoCaja7dias.reduce((acc, d) => acc + d.Egresos, 0);
  const balance7dias = totalIngresos7dias - totalEgresos7dias;

  // --- Gráfico 2: Top 5 productos más vendidos ---
  const top5Productos = useMemo(() => {
    const acumulado = new Map<number, { nombre: string; unidades: number; ingreso: number }>();

    for (const venta of ventas) {
      for (const detalle of venta.detalles ?? []) {
        const producto = productos.find((p) => p.id_producto === detalle.id_producto);
        const nombre = producto?.nombre ?? `Producto #${detalle.id_producto}`;
        const previo = acumulado.get(detalle.id_producto) ?? { nombre, unidades: 0, ingreso: 0 };
        previo.unidades += detalle.cantidad;
        previo.ingreso += detalle.subtotal;
        acumulado.set(detalle.id_producto, previo);
      }
    }

    return Array.from(acumulado.values())
      .sort((a, b) => b.unidades - a.unidades)
      .slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ventas, productos]);

  const COLORES_TOP5 = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

  // --- Gráfico 3: Estado del inventario (Normal / Bajo / Agotado) ---
  const estadoInventario = useMemo(() => {
    const normal = productosActivos.length - productosStockBajo.length - productosAgotados.length;
    return [
      { name: 'Stock Normal', value: normal, color: '#10b981' },
      { name: 'Stock Bajo', value: productosStockBajo.length, color: '#f59e0b' },
      { name: 'Agotado', value: productosAgotados.length, color: '#ef4444' },
    ].filter((d) => d.value > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productosActivos.length, productosStockBajo.length, productosAgotados.length]);

  const ultimasVentas = ventas.slice(0, 5);

  return (
    <div className="p-6 md:p-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>

      {/* 6 KPIs */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          etiqueta="Ventas de hoy"
          valor={`S/ ${totalVentasHoy.toFixed(2)}`}
          detalle={`${ventasHoy.length} transacción(es)`}
          acento="emerald"
        />
        <KpiCard
          etiqueta="Productos registrados"
          valor={cargando ? '—' : String(productosActivos.length)}
          detalle={`${productos.length} en catálogo total`}
          acento="blue"
        />
        <KpiCard
          etiqueta="Usuarios activos"
          valor={cargando ? '—' : String(usuariosActivos.length)}
          detalle={`${usuarios.length} en el sistema`}
          acento="blue"
        />
        <KpiCard
          etiqueta="Alertas de stock bajo"
          valor={cargando ? '—' : String(productosStockBajo.length + productosAgotados.length)}
          detalle="Productos en, bajo el mínimo o agotados"
          acento="amber"
        />
        <KpiCard
          etiqueta="Compras este mes"
          valor={cargando ? '—' : `S/ ${totalComprasDelMes.toFixed(2)}`}
          detalle={`${comprasDelMes.length} ingreso(s) de mercadería`}
          acento="rose"
        />
        <KpiCard
          etiqueta="Valorización de inventario"
          valor={cargando ? '—' : `S/ ${valorizacionInventario.toFixed(2)}`}
          detalle="Stock actual a costo estudio / compra"
          acento="violet"
        />
      </div>

      {/* Indicadores de Control (IRA, IPP y Alertas de Vencimiento) */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to="/conteos"
          className="block rounded-2xl border border-blue-200 bg-blue-50/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-blue-500/30 dark:bg-blue-500/10"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
            IRA — Exactitud de Registro
          </p>
          <p className="mt-1 text-3xl font-bold text-blue-900 dark:text-blue-200">
            {cargando
              ? '—'
              : indicadores?.ira.ultimo_ira_porcentaje !== null &&
                  indicadores?.ira.ultimo_ira_porcentaje !== undefined
                ? `${indicadores.ira.ultimo_ira_porcentaje.toFixed(2)}%`
                : 'Sin cierre'}
          </p>
          <p className="mt-1 text-xs text-blue-700/80 dark:text-blue-300/80">
            {indicadores?.ira.ultimo_conteo
              ? `${indicadores.ira.ultimo_conteo.exactos}/${indicadores.ira.ultimo_conteo.items} ítems exactos (Conteo #${indicadores.ira.ultimo_conteo.id_conteo})`
              : 'Ir a Conteo Físico para auditar'}
          </p>
        </Link>

        <Link
          to="/reportes"
          className="block rounded-2xl border border-rose-200 bg-rose-50/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-rose-500/30 dark:bg-rose-500/10"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-400">
            IPP — Pérdidas por Caducidad
          </p>
          <p className="mt-1 text-3xl font-bold text-rose-900 dark:text-rose-200">
            {cargando ? '—' : `${(indicadores?.ipp.ipp_porcentaje ?? 0).toFixed(2)}%`}
          </p>
          <p className="mt-1 text-xs text-rose-700/80 dark:text-rose-300/80">
            S/ {(indicadores?.ipp.costo_perdidas_caducidad ?? 0).toFixed(2)} perdidos (
            {indicadores?.ipp.unidades_caducadas ?? 0} u.)
          </p>
        </Link>

        <Link
          to="/vencimientos"
          className="block rounded-2xl border border-amber-200 bg-amber-50/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-amber-500/30 dark:bg-amber-500/10"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            Alertas de Caducidad
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-900 dark:text-amber-200">
            {cargando
              ? '—'
              : `${(indicadores?.alertas.vencidos.lotes ?? 0) + (indicadores?.alertas.por_vencer.lotes ?? 0)} lote(s)`}
          </p>
          <p className="mt-1 text-xs text-amber-700/80 dark:text-amber-300/80">
            {indicadores?.alertas.vencidos.lotes ?? 0} vencido(s) ·{' '}
            {indicadores?.alertas.por_vencer.lotes ?? 0} por vencer
          </p>
        </Link>
      </div>

      {/* Gráfico 1: Ingresos vs. Egresos */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Ingresos vs. Egresos — últimos 7 días
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              balance7dias >= 0
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400'
            }`}
          >
            Balance: S/ {balance7dias.toFixed(2)}
          </span>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={flujoCaja7dias} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke={colorGrid} vertical={false} />
            <XAxis dataKey="dia" stroke={colorEjes} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke={colorEjes} fontSize={12} tickLine={false} axisLine={false} width={40} />
            <Tooltip content={<TooltipMoneda />} cursor={{ fill: colorGrid, opacity: 0.3 }} />
            <Legend wrapperStyle={{ fontSize: 12, color: colorLeyenda }} />
            <Bar dataKey="Ingresos" name="Ingresos" fill="#10b981" radius={[6, 6, 0, 0]} />
            <Bar dataKey="Egresos" name="Egresos" fill="#ef4444" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico 2 y 3: Top 5 productos + Estado del inventario */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
            Top 5 productos más vendidos
          </h2>

          {top5Productos.length === 0 ? (
            <p className="flex h-[260px] items-center justify-center text-center text-sm text-slate-400">
              Aún no hay suficientes ventas para calcular un ranking
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={top5Productos} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colorGrid} horizontal={false} />
                <XAxis type="number" stroke={colorEjes} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="nombre"
                  stroke={colorEjes}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={110}
                  tick={{ fill: colorEjes }}
                />
                <Tooltip content={<TooltipTop5 />} cursor={{ fill: colorGrid, opacity: 0.3 }} />
                <Bar dataKey="unidades" name="Unidades vendidas" radius={[0, 6, 6, 0]}>
                  {top5Productos.map((_, i) => (
                    <Cell key={i} fill={COLORES_TOP5[i % COLORES_TOP5.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
            Estado del inventario
          </h2>

          {estadoInventario.length === 0 ? (
            <p className="flex h-[260px] items-center justify-center text-center text-sm text-slate-400">
              No hay productos activos para mostrar
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={estadoInventario}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke={colorFondoTarjeta}
                  strokeWidth={3}
                >
                  {estadoInventario.map((entrada) => (
                    <Cell key={entrada.name} fill={entrada.color} />
                  ))}
                </Pie>
                <Tooltip content={<TooltipInventario />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  wrapperStyle={{ fontSize: 12, color: colorLeyenda }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Últimas ventas */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-700">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Últimas ventas globales
          </h2>
        </div>

        <table className="w-full text-sm">
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {!cargando && ultimasVentas.length === 0 && (
              <tr>
                <td className="px-5 py-6 text-center text-slate-400" colSpan={3}>
                  Aún no hay ventas registradas
                </td>
              </tr>
            )}
            {ultimasVentas.map((venta) => (
              <tr key={venta.id_venta} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                  Venta #{venta.id_venta}
                </td>
                <td className="px-5 py-3 text-slate-400">
                  {new Date(venta.fecha).toLocaleString('es-PE', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </td>
                <td className="px-5 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                  S/ {venta.total.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}