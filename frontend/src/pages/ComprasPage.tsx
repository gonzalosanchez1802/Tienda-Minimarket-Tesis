import { useEffect, useState } from 'react';
import { proveedorService } from '../services/proveedorService';
import { compraService } from '../services/compraService';
import { BuscadorProductoCompra } from '../components/compras/BuscadorProductoCompra';
import { CarritoCompra } from '../components/compras/CarritoCompra';
import { extraerMensajeError } from '../utils/extraerMensajeError';
import type { Proveedor } from '../types/proveedor.types';
import type { Producto } from '../types/producto.types';
import type { CarritoCompraItem, CreateCompraDto } from '../types/compra.types';

export function ComprasPage() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [idProveedor, setIdProveedor] = useState<number | ''>('');
  const [cargandoProveedores, setCargandoProveedores] = useState(true);

  const [carrito, setCarrito] = useState<CarritoCompraItem[]>([]);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [ingresoExitoso, setIngresoExitoso] = useState<{ id_compra: number; total: number } | null>(
    null,
  );

  useEffect(() => {
    (async () => {
      setCargandoProveedores(true);
      try {
        const data = await proveedorService.getAll({ estado: 'activos' });
        setProveedores(data);
      } finally {
        setCargandoProveedores(false);
      }
    })();
  }, []);

  const handleAgregarAlCarrito = (producto: Producto) => {
    setError(null);
    setIngresoExitoso(null);

    setCarrito((prev) => {
      const existente = prev.find((item) => item.id_producto === producto.id_producto);
      if (existente) {
        return prev.map((item) =>
          item.id_producto === producto.id_producto
            ? { ...item, cantidad: item.cantidad + 1 }
            : item,
        );
      }
      const nuevoItem: CarritoCompraItem = {
        id_producto: producto.id_producto,
        nombre: producto.nombre,
        codigo_barras: producto.codigo_barras,
        es_perecible: Boolean(producto.es_perecible),
        precio_unitario: producto.precio_compra,
        cantidad: 1,
        fecha_caducidad: '',
      };
      return [...prev, nuevoItem];
    });
  };

  const handleCambiarCantidad = (id_producto: number, cantidad: number) => {
    if (cantidad <= 0) return;
    setCarrito((prev) =>
      prev.map((item) => (item.id_producto === id_producto ? { ...item, cantidad } : item)),
    );
  };

  const handleCambiarPrecio = (id_producto: number, precio: number) => {
    if (precio < 0) return;
    setCarrito((prev) =>
      prev.map((item) =>
        item.id_producto === id_producto ? { ...item, precio_unitario: precio } : item,
      ),
    );
  };

  const handleCambiarFechaCaducidad = (id_producto: number, fecha_caducidad: string) => {
    setError(null);
    setCarrito((prev) =>
      prev.map((item) =>
        item.id_producto === id_producto ? { ...item, fecha_caducidad } : item,
      ),
    );
  };

  const handleEliminar = (id_producto: number) => {
    setCarrito((prev) => prev.filter((item) => item.id_producto !== id_producto));
  };

  const handleRegistrar = async () => {
    if (carrito.length === 0 || !idProveedor || procesando) return;
    if (carrito.some((item) => item.es_perecible && !item.fecha_caducidad)) {
      setError('Indica la fecha de caducidad para todos los productos perecibles');
      return;
    }

    setProcesando(true);
    setError(null);

    const dto: CreateCompraDto = {
      id_proveedor: Number(idProveedor),
      detalles: carrito.map((item) => ({
        id_producto: item.id_producto,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        fecha_caducidad: item.es_perecible ? item.fecha_caducidad : undefined,
      })),
    };

    try {
      const compra = await compraService.create(dto);
      setIngresoExitoso({ id_compra: compra.id_compra, total: compra.total });
      setCarrito([]);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo registrar el ingreso'));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="flex h-screen flex-col p-6 md:p-8">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Ingreso de mercadería</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Registra la mercadería que llega de un proveedor, genera lotes con caducidad en perecibles y suma el stock automáticamente
        </p>
      </div>

      {ingresoExitoso && (
        <div className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400">
          Ingreso #{ingresoExitoso.id_compra} registrado — Total S/ {ingresoExitoso.total.toFixed(2)}
        </div>
      )}

      <div className="mb-4 max-w-sm">
        <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
          Proveedor
        </label>
        <select
          value={idProveedor}
          onChange={(e) => setIdProveedor(e.target.value ? Number(e.target.value) : '')}
          disabled={cargandoProveedores}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm transition-colors duration-200 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="">
            {cargandoProveedores ? 'Cargando proveedores...' : 'Selecciona un proveedor'}
          </option>
          {proveedores.map((proveedor) => (
            <option key={proveedor.id_proveedor} value={proveedor.id_proveedor}>
              {proveedor.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-6 overflow-hidden md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <BuscadorProductoCompra onAgregar={handleAgregarAlCarrito} refreshKey={refreshKey} />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <CarritoCompra
            items={carrito}
            proveedorSeleccionado={idProveedor !== ''}
            procesando={procesando}
            error={error}
            onCambiarCantidad={handleCambiarCantidad}
            onCambiarPrecio={handleCambiarPrecio}
            onCambiarFechaCaducidad={handleCambiarFechaCaducidad}
            onEliminar={handleEliminar}
            onRegistrar={handleRegistrar}
          />
        </div>
      </div>
    </div>
  );
}
