import { useEffect, useState } from 'react';
import { proveedorService, type EstadoProveedor } from '../services/proveedorService';
import { ProveedorFormModal } from '../components/proveedores/ProveedorFormModal';
import type { Proveedor, CreateProveedorDto, UpdateProveedorDto } from '../types/proveedor.types';

const TABS: { valor: EstadoProveedor; etiqueta: string }[] = [
  { valor: 'activos', etiqueta: 'Activos' },
  { valor: 'desactivados', etiqueta: 'Desactivados' },
  { valor: 'todos', etiqueta: 'Todos' },
];

export function ProveedoresPage() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState<EstadoProveedor>('activos');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [proveedorSeleccionado, setProveedorSeleccionado] = useState<Proveedor | null>(null);

  const cargarProveedores = async (q: string, estadoActual: EstadoProveedor) => {
    setCargando(true);
    try {
      const data = await proveedorService.getAll({ q: q || undefined, estado: estadoActual });
      setProveedores(data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProveedores(busqueda, estado);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  const handleBuscar = (valor: string) => {
    setBusqueda(valor);
    cargarProveedores(valor, estado);
  };

  const handleNuevo = () => {
    setProveedorSeleccionado(null);
    setModalAbierto(true);
  };

  const handleEditar = (proveedor: Proveedor) => {
    setProveedorSeleccionado(proveedor);
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setProveedorSeleccionado(null);
  };

  const handleGuardar = async (dto: CreateProveedorDto | UpdateProveedorDto) => {
    if (proveedorSeleccionado) {
      await proveedorService.update(proveedorSeleccionado.id_proveedor, dto as UpdateProveedorDto);
    } else {
      await proveedorService.create(dto as CreateProveedorDto);
    }
    await cargarProveedores(busqueda, estado);
  };

  // Si el filtro actual no admite ambos estados, la fila desaparece de la vista;
  // si admite ambos ("todos"), solo se actualiza su badge.
  const aplicarCambioLocal = (id: number, nuevoActivo: boolean) => {
    if (estado === 'todos') {
      setProveedores((prev) =>
        prev.map((p) => (p.id_proveedor === id ? { ...p, activo: nuevoActivo } : p)),
      );
    } else {
      setProveedores((prev) => prev.filter((p) => p.id_proveedor !== id));
    }
  };

  const handleDesactivar = async (proveedor: Proveedor) => {
    const confirmado = window.confirm(`¿Desactivar a "${proveedor.nombre}"?`);
    if (!confirmado) return;

    try {
      await proveedorService.remove(proveedor.id_proveedor);
      aplicarCambioLocal(proveedor.id_proveedor, false);
    } catch (err: any) {
      alert(err?.response?.data?.message ?? 'No se pudo desactivar el proveedor');
    }
  };

  const handleReactivar = async (proveedor: Proveedor) => {
    try {
      await proveedorService.reactivar(proveedor.id_proveedor);
      aplicarCambioLocal(proveedor.id_proveedor, true);
    } catch (err: any) {
      alert(err?.response?.data?.message ?? 'No se pudo reactivar el proveedor');
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Proveedores</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Administra a quién le compras mercadería
          </p>
        </div>
        <button
          onClick={handleNuevo}
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
        >
          + Nuevo proveedor
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
          {TABS.map((tab) => (
            <button
              key={tab.valor}
              onClick={() => setEstado(tab.valor)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
                estado === tab.valor
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.etiqueta}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Buscar por nombre o RUC/DNI..."
          value={busqueda}
          onChange={(e) => handleBuscar(e.target.value)}
          className="w-full max-w-sm rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3 font-medium">Nombre</th>
              <th className="px-5 py-3 font-medium">RUC/DNI</th>
              <th className="px-5 py-3 font-medium">Teléfono</th>
              <th className="px-5 py-3 font-medium">Estado</th>
              <th className="px-5 py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {cargando && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                  Cargando...
                </td>
              </tr>
            )}

            {!cargando && proveedores.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                  No hay proveedores que coincidan con este filtro.
                </td>
              </tr>
            )}

            {proveedores.map((proveedor) => (
              <tr
                key={proveedor.id_proveedor}
                className={`transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-900/40 ${
                  !proveedor.activo ? 'opacity-50' : ''
                }`}
              >
                <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                  {proveedor.nombre}
                </td>
                <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                  {proveedor.ruc_dni ?? '—'}
                </td>
                <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                  {proveedor.telefono ?? '—'}
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      proveedor.activo
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                        : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                    }`}
                  >
                    {proveedor.activo ? 'Activo' : 'Desactivado'}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => handleEditar(proveedor)}
                    className="mr-3 font-medium text-slate-600 transition-colors hover:text-blue-600 hover:underline dark:text-slate-300"
                  >
                    Editar
                  </button>
                  {proveedor.activo ? (
                    <button
                      onClick={() => handleDesactivar(proveedor)}
                      className="font-medium text-red-600 transition-colors hover:text-red-800 hover:underline dark:text-red-400"
                    >
                      Desactivar
                    </button>
                  ) : (
                    <button
                      onClick={() => handleReactivar(proveedor)}
                      className="font-medium text-emerald-700 transition-colors hover:text-emerald-900 hover:underline dark:text-emerald-400"
                    >
                      Reactivar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ProveedorFormModal
        isOpen={modalAbierto}
        proveedor={proveedorSeleccionado}
        onClose={handleCerrarModal}
        onSubmit={handleGuardar}
      />
    </div>
  );
}