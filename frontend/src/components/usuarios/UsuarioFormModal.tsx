import { useEffect, useState, type FormEvent } from 'react';
import type { Usuario, CreateUsuarioDto, UpdateUsuarioDto } from '../../types/usuario.types';

interface UsuarioFormModalProps {
  isOpen: boolean;
  usuario: Usuario | null; // null = modo "crear", con datos = modo "editar"
  onClose: () => void;
  onSubmit: (dto: CreateUsuarioDto | UpdateUsuarioDto) => Promise<void>;
}

interface FormState {
  nombre_completo: string;
  usuario: string;
  password: string;
  id_rol: number;
}

const initialState: FormState = {
  nombre_completo: '',
  usuario: '',
  password: '',
  id_rol: 2, // Cajero por defecto
};

export function UsuarioFormModal({ isOpen, usuario, onClose, onSubmit }: UsuarioFormModalProps) {
  const [form, setForm] = useState<FormState>(initialState);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const esEdicion = usuario !== null;

  useEffect(() => {
    if (usuario) {
      setForm({
        nombre_completo: usuario.nombre_completo,
        usuario: usuario.usuario,
        password: '',
        id_rol: usuario.id_rol,
      });
    } else {
      setForm(initialState);
    }
    setError(null);
  }, [usuario, isOpen]);

  if (!isOpen) return null;

  const handleChange = (campo: keyof FormState, valor: string) => {
    setForm((prev) => ({
      ...prev,
      [campo]: campo === 'id_rol' ? Number(valor) : valor,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);

    try {
      if (esEdicion) {
        // En edición, si dejan la contraseña en blanco, no se envía (no se cambia)
        const dto: UpdateUsuarioDto = {
          nombre_completo: form.nombre_completo,
          usuario: form.usuario,
          id_rol: form.id_rol,
        };
        if (form.password.trim()) {
          dto.password = form.password;
        }
        await onSubmit(dto);
      } else {
        const dto: CreateUsuarioDto = {
          nombre_completo: form.nombre_completo,
          usuario: form.usuario,
          password: form.password,
          id_rol: form.id_rol,
        };
        await onSubmit(dto);
      }
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo guardar el usuario');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl transition-all duration-300 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-white">
          {esEdicion ? 'Editar usuario' : 'Nuevo usuario'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Nombre completo
            </label>
            <input
              type="text"
              required
              value={form.nombre_completo}
              onChange={(e) => handleChange('nombre_completo', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Usuario
            </label>
            <input
              type="text"
              required
              value={form.usuario}
              onChange={(e) => handleChange('usuario', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Contraseña {esEdicion && <span className="text-slate-400">(opcional)</span>}
            </label>
            <input
              type="password"
              required={!esEdicion}
              minLength={6}
              placeholder={esEdicion ? 'Dejar en blanco para no cambiarla' : ''}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Rol
            </label>
            <select
              value={form.id_rol}
              onChange={(e) => handleChange('id_rol', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value={1}>Administrador</option>
              <option value={2}>Cajero</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:bg-blue-700 disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}