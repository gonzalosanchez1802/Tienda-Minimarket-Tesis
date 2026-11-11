import { useEffect, useMemo, useState } from 'react';
import { ventaService } from '../services/ventaService';
import { productoService } from '../services/productoService';
import { usuarioService } from '../services/usuarioService';
import { useAuth } from '../hooks/useAuth';
import { generarTicketVenta } from '../utils/generarTicketVenta';
import { exportarExcel } from '../utils/exportarExcel';
import type { Venta } from '../types/venta.types';

export function VentasHistorialPage() {
  const { user } = useAuth();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  // Mapas de apoyo para poder armar el ticket al reimprimir: el backend
  // no manda nombre de producto ni nombre de cajero dentro de /api/ventas,
  // solo id_producto e id_usuario_cajero. Se resuelven una sola vez al cargar.
  const [productosMap, setProductosMap] = useState<Record<number, string>>({});
  const [usuariosMap, setUsuariosMap] = useState<Record<number, string>>({});

  const esAdministrador = user?.rol === 'Administrador';

  useEffect(() => {
    (async () => {
      setCargando(true);
      try {
        const [ventasData, productosData] = await Promise.all([
          ventaService.getAll(),
          productoService.getAll({ estado: 'todos' }),
        ]);

        setVentas(ventasData);
        setProductosMap(Object.fromEntries(productosData.map((p) => [p.id_producto, p.nombre])));

        // /api/usuarios es exclusivo de Administrador; un Cajero solo ve sus
        // propias ventas, así que no necesita resolver nombres de terceros.
        if (esAdministrador) {
          const usuariosData = await usuarioService.getAll();
          setUsuariosMap(
            Object.fromEntries(usuariosData.map((u) => [u.id_usuario, u.nombre_completo])),
          );
        }
      } finally {
        setCargando(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const obtenerNombreCajero = (venta: Venta): string => {
    if (!esAdministrador) return user?.nombre_completo ?? '—';
    return usuariosMap[venta.id_usuario_cajero] ?? `Usuario #${venta.id_usuario_cajero}`;
  };

  const ventasFiltradas = useMemo(() => {
    if (!busqueda.trim()) return ventas;
    const q = busqueda.trim().toLowerCase();
    return ventas.filter((venta) => {
      const coincideId = String(venta.id_venta).includes(q);
      const coincideComprobante = venta.tipo_comprobante.toLowerCase().includes(q);
      const coincideCajero = obtenerNombreCajero(venta).toLowerCase().includes(q);
      return coincideId || coincideComprobante || coincideCajero;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busqueda, ventas, usuariosMap]);

  const handleReimprimir = (venta: Venta) => {
    const items = (venta.detalles ?? []).map((detalle) => ({
      nombre: productosMap[detalle.id_producto] ?? `Producto #${detalle.id_producto}`,
      cantidad: detalle.cantidad,
      precio_unitario: detalle.precio_unitario,
    }));

    generarTicketVenta({
      id_venta: venta.id_venta,
      fecha: venta.fecha,
      cajero: obtenerNombreCajero(venta),
      tipo_comprobante: venta.tipo_comprobante,
      items,
      total: venta.total,
    });
  };

  const handleExportar = () => {
    const filas = ventasFiltradas.map((venta) => ({
      'N° Venta': venta.id_venta,
      Fecha: new Date(venta.fecha).toLocaleString('es-PE', {
        dateStyle: 'short',
        timeStyle: 'short',
      }),
      Comprobante: venta.tipo_comprobante,
      Cajero: obtenerNombreCajero(venta),
      'N° Items': venta.detalles?.length ?? 0,
      Total: venta.total,
    }));

    exportarExcel(filas, esAdministrador ? 'historial_ventas' : 'mis_ventas', 'Ventas');
  };

  const numeroColumnas = esAdministrador ? 7 : 6;

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          {esAdministrador ? 'Historial de ventas' : 'Mis ventas'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {esAdministrador
            ? 'Todas las ventas registradas en el sistema'
            : 'Las ventas que tú has registrado'}
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder="Buscar por N° de venta, comprobante o cajero..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full max-w-sm rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />

        <button
          onClick={handleExportar}
          disabled={cargando || ventasFiltradas.length === 0}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-md"
        >
          📊 Exportar Reporte
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3 font-medium">N° Venta</th>
              <th className="px-5 py-3 font-medium">Fecha</th>
              <th className="px-5 py-3 font-medium">Comprobante</th>
              {esAdministrador && <th className="px-5 py-3 font-medium">Cajero</th>}
              <th className="px-5 py-3 font-medium">Items</th>
              <th className="px-5 py-3 text-right font-medium">Total</th>
              <th className="px-5 py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {cargando && (
              <tr>
                <td colSpan={numeroColumnas} className="px-5 py-8 text-center text-slate-400">
                  Cargando...
                </td>
              </tr>
            )}

            {!cargando && ventasFiltradas.length === 0 && (
              <tr>
                <td colSpan={numeroColumnas} className="px-5 py-8 text-center text-slate-400">
                  {busqueda
                    ? 'No hay ventas que coincidan con la búsqueda.'
                    : 'Todavía no hay ventas registradas.'}
                </td>
              </tr>
            )}

            {ventasFiltradas.map((venta) => (
              <tr
                key={venta.id_venta}
                className="transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-900/40"
              >
                <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                  #{venta.id_venta}
                </td>
                <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                  {new Date(venta.fecha).toLocaleString('es-PE', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </td>
                <td className="px-5 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                    {venta.tipo_comprobante}
                  </span>
                </td>
                {esAdministrador && (
                  <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                    {obtenerNombreCajero(venta)}
                  </td>
                )}
                <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                  {venta.detalles?.length ?? 0} producto(s)
                </td>
                <td className="px-5 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                  S/ {venta.total.toFixed(2)}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => handleReimprimir(venta)}
                    className="font-medium text-blue-600 transition-colors hover:text-blue-800 hover:underline dark:text-blue-400"
                  >
                    🖨️ Reimprimir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}