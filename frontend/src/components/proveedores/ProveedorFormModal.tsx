import { useEffect, useState, type FormEvent } from 'react';
import type { Proveedor, CreateProveedorDto, UpdateProveedorDto } from '../../types/proveedor.types';

interface ProveedorFormModalProps {
  isOpen: boolean;
  proveedor: Proveedor | null; // null = modo "crear", con datos = modo "editar"
  onClose: () => void;
  onSubmit: (dto: CreateProveedorDto | UpdateProveedorDto) => Promise<void>;
}

const initialState: CreateProveedorDto = {
  nombre: '',
  ruc_dni: '',
  telefono: '',
  direccion: '',
};

export function ProveedorFormModal({ isOpen, proveedor, onClose, onSubmit }: ProveedorFormModalProps) {
  const [form, setForm] = useState<CreateProveedorDto>(initialState);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const esEdicion = proveedor !== null;

  useEffect(() => {
    if (proveedor) {
      setForm({
        nombre: proveedor.nombre,
        ruc_dni: proveedor.ruc_dni ?? '',
        telefono: proveedor.telefono ?? '',
        direccion: proveedor.direccion ?? '',
      });
    } else {
      setForm(initialState);
    }
    setError(null);
  }, [proveedor, isOpen]);

  if (!isOpen) return null;

  const handleChange = (campo: keyof CreateProveedorDto, valor: string) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      await onSubmit(form);
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo guardar el proveedor');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl transition-all duration-300 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-white">
          {esEdicion ? 'Editar proveedor' : 'Nuevo proveedor'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Nombre / Razón social
            </label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => handleChange('nombre', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              RUC / DNI (opcional)
            </label>
            <input
              type="text"
              value={form.ruc_dni}
              onChange={(e) => handleChange('ruc_dni', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Teléfono (opcional)
            </label>
            <input
              type="text"
              value={form.telefono}
              onChange={(e) => handleChange('telefono', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Dirección (opcional)
            </label>
            <input
              type="text"
              value={form.direccion}
              onChange={(e) => handleChange('direccion', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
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
              {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear proveedor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}