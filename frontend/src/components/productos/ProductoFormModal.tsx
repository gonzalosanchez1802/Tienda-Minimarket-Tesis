import { useEffect, useState, type FormEvent } from 'react';
import { extraerMensajeError } from '../../utils/extraerMensajeError';
import type { Categoria } from '../../types/categoria.types';
import type { Producto, CreateProductoDto, UpdateProductoDto } from '../../types/producto.types';

interface ProductoFormModalProps {
  isOpen: boolean;
  producto: Producto | null; // null = modo "crear", con datos = modo "editar"
  categorias: Categoria[];
  onClose: () => void;
  onSubmit: (dto: CreateProductoDto | UpdateProductoDto) => Promise<void>;
}

interface FormState {
  nombre: string;
  codigo_barras: string;
  id_categoria: number | '';
  precio_compra: number;
  costo_estudio: string;
  precio_venta: number;
  stock_actual: number;
  stock_minimo: number;
  es_perecible: boolean;
}

const initialState: FormState = {
  nombre: '',
  codigo_barras: '',
  id_categoria: '',
  precio_compra: 0,
  costo_estudio: '',
  precio_venta: 0,
  stock_actual: 0,
  stock_minimo: 0,
  es_perecible: false,
};

export function ProductoFormModal({
  isOpen,
  producto,
  categorias,
  onClose,
  onSubmit,
}: ProductoFormModalProps) {
  const [form, setForm] = useState<FormState>(initialState);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const esEdicion = producto !== null;

  useEffect(() => {
    if (producto) {
      setForm({
        nombre: producto.nombre,
        codigo_barras: producto.codigo_barras ?? '',
        id_categoria: producto.id_categoria ?? '',
        precio_compra: producto.precio_compra,
        costo_estudio: producto.costo_estudio !== null ? String(producto.costo_estudio) : '',
        precio_venta: producto.precio_venta,
        stock_actual: producto.stock_actual,
        stock_minimo: producto.stock_minimo,
        es_perecible: Boolean(producto.es_perecible),
      });
    } else {
      setForm(initialState);
    }
    setError(null);
  }, [producto, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);

    const costoEstudioTrim = form.costo_estudio.trim();
    const dto: CreateProductoDto | UpdateProductoDto = {
      nombre: form.nombre.trim(),
      codigo_barras: form.codigo_barras.trim() || undefined,
      id_categoria: form.id_categoria === '' ? undefined : Number(form.id_categoria),
      precio_compra: form.precio_compra,
      costo_estudio: costoEstudioTrim === '' ? null : Number(costoEstudioTrim),
      precio_venta: form.precio_venta,
      stock_actual: form.stock_actual,
      stock_minimo: form.stock_minimo,
      es_perecible: form.es_perecible,
    };

    try {
      await onSubmit(dto);
      onClose();
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo guardar el producto'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl transition-all duration-300 dark:bg-slate-800">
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
              onChange={(e) => setForm((prev) => ({ ...prev, nombre: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Categoría
              </label>
              <select
                value={form.id_categoria}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    id_categoria: e.target.value ? Number(e.target.value) : '',
                  }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="">Sin categoría</option>
                {categorias.map((cat) => (
                  <option key={cat.id_categoria} value={cat.id_categoria}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Código de barras
              </label>
              <input
                type="text"
                placeholder="Opcional"
                value={form.codigo_barras}
                onChange={(e) => setForm((prev) => ({ ...prev, codigo_barras: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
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
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, precio_compra: Number(e.target.value) }))
                }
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
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, precio_venta: Number(e.target.value) }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Stock actual
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.stock_actual}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, stock_actual: Number(e.target.value) }))
                }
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
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, stock_minimo: Number(e.target.value) }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Costo estudio
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Opcional"
                value={form.costo_estudio}
                onChange={(e) => setForm((prev) => ({ ...prev, costo_estudio: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 dark:border-slate-700 dark:bg-slate-900/50">
            <input
              type="checkbox"
              checked={form.es_perecible}
              onChange={(e) => setForm((prev) => ({ ...prev, es_perecible: e.target.checked }))}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <div>
              <span className="block text-sm font-medium text-slate-800 dark:text-white">
                Producto perecible
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Exige fecha de caducidad al ingresar compras y descuenta por lote (FEFO)
              </span>
            </div>
          </label>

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
