import { useEffect, useMemo, useState } from 'react';
import { productoService, type EstadoProducto } from '../services/productoService';
import { categoriaService } from '../services/categoriaService';
import { ProductoFormModal } from '../components/productos/ProductoFormModal';
import { exportarExcel } from '../utils/exportarExcel';
import type { Categoria } from '../types/categoria.types';
import type { Producto, CreateProductoDto, UpdateProductoDto } from '../types/producto.types';

const TABS: { valor: EstadoProducto; etiqueta: string }[] = [
  { valor: 'activos', etiqueta: 'Activos' },
  { valor: 'desactivados', etiqueta: 'Desactivados' },
  { valor: 'todos', etiqueta: 'Todos' },
];

export function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState<EstadoProducto>('activos');
  const [idCategoriaFiltro, setIdCategoriaFiltro] = useState<number | ''>('');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);

  const cargarProductos = async (q: string, estadoActual: EstadoProducto) => {
    setCargando(true);
    try {
      const data = await productoService.getAll({ q: q || undefined, estado: estadoActual });
      setProductos(data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    categoriaService.getAll().then(setCategorias).catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    cargarProductos(busqueda, estado);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  const productosFiltrados = useMemo(() => {
    if (idCategoriaFiltro === '') return productos;
    return productos.filter((p) => p.id_categoria === idCategoriaFiltro);
  }, [productos, idCategoriaFiltro]);

  const handleBuscar = (valor: string) => {
    setBusqueda(valor);
    cargarProductos(valor, estado);
  };

  const handleNuevo = () => {
    setProductoSeleccionado(null);
    setModalAbierto(true);
  };

  const handleEditar = (producto: Producto) => {
    setProductoSeleccionado(producto);
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setProductoSeleccionado(null);
  };

  const handleGuardar = async (dto: CreateProductoDto | UpdateProductoDto) => {
    if (productoSeleccionado) {
      await productoService.update(productoSeleccionado.id_producto, dto as UpdateProductoDto);
    } else {
      await productoService.create(dto as CreateProductoDto);
    }
    await cargarProductos(busqueda, estado);
  };

  const aplicarCambioLocal = (id: number, nuevoActivo: boolean) => {
    if (estado === 'todos') {
      setProductos((prev) =>
        prev.map((p) => (p.id_producto === id ? { ...p, activo: nuevoActivo } : p)),
      );
    } else {
      setProductos((prev) => prev.filter((p) => p.id_producto !== id));
    }
  };

  const handleDesactivar = async (producto: Producto) => {
    const confirmado = window.confirm(
      `¿Desactivar "${producto.nombre}"? Ya no aparecerá en el punto de venta.`,
    );
    if (!confirmado) return;

    try {
      await productoService.remove(producto.id_producto);
      aplicarCambioLocal(producto.id_producto, false);
    } catch (err: any) {
      alert(err?.response?.data?.message ?? 'No se pudo desactivar el producto');
    }
  };

  const handleReactivar = async (producto: Producto) => {
    try {
      await productoService.reactivar(producto.id_producto);
      aplicarCambioLocal(producto.id_producto, true);
    } catch (err: any) {
      alert(err?.response?.data?.message ?? 'No se pudo reactivar el producto');
    }
  };

  const handleExportar = () => {
    const filas = productosFiltrados.map((p) => ({
      Nombre: p.nombre,
      Categoría: p.categoria?.nombre ?? 'Sin categoría',
      'Código de barras': p.codigo_barras ?? '',
      Perecible: p.es_perecible ? 'Sí' : 'No',
      'Stock actual': p.stock_actual,
      'Stock vigente': p.stock_vigente ?? p.stock_actual,
      'Stock mínimo': p.stock_minimo,
      'Precio compra': p.precio_compra,
      'Costo estudio': p.costo_estudio ?? '',
      'Precio venta': p.precio_venta,
      Estado: p.activo ? 'Activo' : 'Desactivado',
    }));
    exportarExcel(filas, 'inventario', 'Inventario');
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Almacén</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Catálogo, categorías, perecibles y precios de tu inventario
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportar}
            disabled={cargando || productosFiltrados.length === 0}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-md"
          >
            📊 Exportar Inventario
          </button>
          <button
            onClick={handleNuevo}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
          >
            + Nuevo producto
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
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

          <select
            value={idCategoriaFiltro}
            onChange={(e) => setIdCategoriaFiltro(e.target.value ? Number(e.target.value) : '')}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat.id_categoria} value={cat.id_categoria}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          placeholder="Buscar por nombre o código de barras..."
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
              <th className="px-5 py-3 font-medium">Categoría</th>
              <th className="px-5 py-3 font-medium">Código</th>
              <th className="px-5 py-3 text-right font-medium">Stock</th>
              <th className="px-5 py-3 text-right font-medium">P. Compra</th>
              <th className="px-5 py-3 text-right font-medium">P. Venta</th>
              <th className="px-5 py-3 font-medium">Estado</th>
              <th className="px-5 py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {cargando && (
              <tr>
                <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                  Cargando...
                </td>
              </tr>
            )}

            {!cargando && productosFiltrados.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                  No hay productos que coincidan con este filtro.
                </td>
              </tr>
            )}

            {productosFiltrados.map((producto) => {
              const stockVigente = producto.stock_vigente ?? producto.stock_actual;
              const stockBajo = stockVigente <= producto.stock_minimo;
              const tieneVencido =
                producto.es_perecible && stockVigente < producto.stock_actual;

              return (
                <tr
                  key={producto.id_producto}
                  className={`transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-900/40 ${
                    !producto.activo ? 'opacity-50' : ''
                  }`}
                >
                  <td className="px-5 py-3 font-medium text-slate-800 dark:text-white">
                    <div className="flex items-center gap-2">
                      <span>{producto.nombre}</span>
                      {producto.es_perecible && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                          Perecible
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                    {producto.categoria?.nombre ?? '—'}
                  </td>
                  <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                    {producto.codigo_barras ?? '—'}
                  </td>
                  <td
                    className={`px-5 py-3 text-right ${
                      stockBajo
                        ? 'font-semibold text-red-600 dark:text-red-400'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <div>{producto.stock_actual}</div>
                    {tieneVencido && (
                      <div className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                        Vigente: {stockVigente}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300">
                    {producto.costo_unitario != null && Number(producto.costo_unitario) > 0
                      ? `S/ ${Number(producto.costo_unitario).toFixed(2)}`
                      : producto.precio_compra != null && Number(producto.precio_compra) > 0
                      ? `S/ ${Number(producto.precio_compra).toFixed(2)}`
                      : '—'}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    S/ {producto.precio_venta.toFixed(2)}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        producto.activo
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {producto.activo ? 'Activo' : 'Desactivado'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleEditar(producto)}
                      className="mr-3 font-medium text-slate-600 transition-colors hover:text-blue-600 hover:underline dark:text-slate-300"
                    >
                      Editar
                    </button>
                    {producto.activo ? (
                      <button
                        onClick={() => handleDesactivar(producto)}
                        className="font-medium text-red-600 transition-colors hover:text-red-800 hover:underline dark:text-red-400"
                      >
                        Desactivar
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReactivar(producto)}
                        className="font-medium text-emerald-700 transition-colors hover:text-emerald-900 hover:underline dark:text-emerald-400"
                      >
                        Reactivar
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ProductoFormModal
        isOpen={modalAbierto}
        producto={productoSeleccionado}
        categorias={categorias}
        onClose={handleCerrarModal}
        onSubmit={handleGuardar}
      />
    </div>
  );
}
