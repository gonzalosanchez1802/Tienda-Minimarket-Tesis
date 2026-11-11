import { useEffect, useState } from 'react';
import { usuarioService } from '../services/usuarioService';
import { UsuarioFormModal } from '../components/usuarios/UsuarioFormModal';
import { useAuth } from '../hooks/useAuth';
import type { Usuario, CreateUsuarioDto, UpdateUsuarioDto } from '../types/usuario.types';

export function UsuariosPage() {
  const { user: usuarioActual } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<Usuario | null>(null);

  const cargarUsuarios = async () => {
    setCargando(true);
    try {
      const data = await usuarioService.getAll();
      setUsuarios(data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const handleNuevo = () => {
    setUsuarioSeleccionado(null);
    setModalAbierto(true);
  };

  const handleEditar = (usuario: Usuario) => {
    setUsuarioSeleccionado(usuario);
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setUsuarioSeleccionado(null);
  };

  const handleGuardar = async (dto: CreateUsuarioDto | UpdateUsuarioDto) => {
    if (usuarioSeleccionado) {
      await usuarioService.update(usuarioSeleccionado.id_usuario, dto as UpdateUsuarioDto);
    } else {
      await usuarioService.create(dto as CreateUsuarioDto);
    }
    await cargarUsuarios();
  };

  const handleDesactivar = async (usuario: Usuario) => {
    const confirmado = window.confirm(`¿Desactivar a "${usuario.nombre_completo}"?`);
    if (!confirmado) return;

    try {
      await usuarioService.remove(usuario.id_usuario);
      setUsuarios((prev) =>
        prev.map((u) => (u.id_usuario === usuario.id_usuario ? { ...u, activo: false } : u)),
      );
    } catch (err: any) {
      alert(err?.response?.data?.message ?? 'No se pudo desactivar el usuario');
    }
  };

  const handleReactivar = async (usuario: Usuario) => {
    try {
      await usuarioService.reactivar(usuario.id_usuario);
      setUsuarios((prev) =>
        prev.map((u) => (u.id_usuario === usuario.id_usuario ? { ...u, activo: true } : u)),
      );
    } catch (err: any) {
      alert(err?.response?.data?.message ?? 'No se pudo reactivar el usuario');
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Usuarios</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Administra el personal con acceso al sistema
          </p>
        </div>
        <button
          onClick={handleNuevo}
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
        >
          + Nuevo usuario
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3 font-medium">Nombre</th>
              <th className="px-5 py-3 font-medium">Usuario</th>
              <th className="px-5 py-3 font-medium">Rol</th>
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

            {!cargando && usuarios.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                  No hay usuarios registrados.
                </td>
              </tr>
            )}

            {usuarios.map((usuario) => {
              const esUsuarioActual = usuario.id_usuario === usuarioActual?.id_usuario;
              return (
                <tr
                  key={usuario.id_usuario}
                  className={`transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-900/40 ${
                    !usuario.activo ? 'opacity-50' : ''
                  }`}
                >
                  <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                    {usuario.nombre_completo}
                    {esUsuarioActual && (
                      <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                        Tú
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                    {usuario.usuario}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        usuario.rol.nombre === 'Administrador'
                          ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400'
                          : 'bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400'
                      }`}
                    >
                      {usuario.rol.nombre}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        usuario.activo
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {usuario.activo ? 'Activo' : 'Desactivado'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleEditar(usuario)}
                      className="mr-3 font-medium text-slate-600 transition-colors hover:text-blue-600 hover:underline dark:text-slate-300"
                    >
                      Editar
                    </button>
                    {!esUsuarioActual &&
                      (usuario.activo ? (
                        <button
                          onClick={() => handleDesactivar(usuario)}
                          className="font-medium text-red-600 transition-colors hover:text-red-800 hover:underline dark:text-red-400"
                        >
                          Desactivar
                        </button>
                      ) : (
                        <button
                          onClick={() => handleReactivar(usuario)}
                          className="font-medium text-emerald-700 transition-colors hover:text-emerald-900 hover:underline dark:text-emerald-400"
                        >
                          Reactivar
                        </button>
                      ))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <UsuarioFormModal
        isOpen={modalAbierto}
        usuario={usuarioSeleccionado}
        onClose={handleCerrarModal}
        onSubmit={handleGuardar}
      />
    </div>
  );
}