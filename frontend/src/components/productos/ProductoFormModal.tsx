import { useEffect, useState, type FormEvent } from 'react';
import type { Producto, CreateProductoDto, UpdateProductoDto } from '../../types/producto.types';

interface ProductoFormModalProps {
  isOpen: boolean;
  producto: Producto | null; // null = modo "crear", con datos = modo "editar"
  onClose: () => void;
  onSubmit: (dto: CreateProductoDto | UpdateProductoDto) => Promise<void>;
}

const initialState: CreateProductoDto = {
  nombre: '',
  codigo_barras: '',
  precio_compra: 0,
  precio_venta: 0,
  stock_actual: 0,
  stock_minimo: 0,
};

export function ProductoFormModal({ isOpen, producto, onClose, onSubmit }: ProductoFormModalProps) {
  const [form, setForm] = useState<CreateProductoDto>(initialState);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const esEdicion = producto !== null;

  useEffect(() => {
    if (producto) {
      setForm({
        nombre: producto.nombre,
        codigo_barras: producto.codigo_barras ?? '',
        precio_compra: producto.precio_compra,
        precio_venta: producto.precio_venta,
        stock_actual: producto.stock_actual,
        stock_minimo: producto.stock_minimo,
      });
    } else {
      setForm(initialState);
    }
    setError(null);
  }, [producto, isOpen]);

  if (!isOpen) return null;

  const handleChange = (campo: keyof CreateProductoDto, valor: string) => {
    const esNumerico = ['precio_compra', 'precio_venta', 'stock_actual', 'stock_minimo'].includes(campo);
    setForm((prev) => ({
      ...prev,
      [campo]: esNumerico ? Number(valor) : valor,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      await onSubmit(form);
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo guardar el producto');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl transition-all duration-300 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-white">
          {esEdicion ? 'Editar producto' : 'Nuevo producto'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Nombre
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
              Código de barras (opcional)
            </label>
            <input
              type="text"
              value={form.codigo_barras}
              onChange={(e) => handleChange('codigo_barras', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Precio compra
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.precio_compra}
                onChange={(e) => handleChange('precio_compra', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Precio venta
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.precio_venta}
                onChange={(e) => handleChange('precio_venta', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Stock actual
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.stock_actual}
                onChange={(e) => handleChange('stock_actual', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Stock mínimo
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.stock_minimo}
                onChange={(e) => handleChange('stock_minimo', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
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
              {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}