import { useEffect, useState, type FormEvent } from 'react';
import { mermaService } from '../../services/mermaService';
import { extraerMensajeError } from '../../utils/extraerMensajeError';
import type { LoteEstadoItem } from '../../types/lote.types';
import type { MotivoMerma } from '../../types/merma.types';

interface RegistrarMermaModalProps {
  isOpen: boolean;
  lote: LoteEstadoItem | null;
  onClose: () => void;
  onSuccess: () => Promise<void>;
}

export function RegistrarMermaModal({
  isOpen,
  lote,
  onClose,
  onSuccess,
}: RegistrarMermaModalProps) {
  const [cantidad, setCantidad] = useState<number>(1);
  const [motivo, setMotivo] = useState<MotivoMerma>('Caducidad');
  const [observacion, setObservacion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (lote) {
      setCantidad(lote.cantidad_disponible);
      setMotivo(lote.estado === 'Vencido' ? 'Caducidad' : 'Deterioro');
      setObservacion('');
      setError(null);
    }
  }, [lote, isOpen]);

  if (!isOpen || !lote) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);

    try {
      await mermaService.create({
        id_lote: lote.id_lote,
        id_producto: lote.id_producto,
        cantidad,
        motivo,
        observacion: observacion.trim() || undefined,
      });
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(extraerMensajeError(err, 'No se pudo registrar el retiro / merma'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl transition-all duration-300 dark:bg-slate-800">
        <h2 className="mb-1 text-lg font-semibold text-slate-800 dark:text-white">
          Registrar retiro / merma
        </h2>
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Descuenta stock del lote, actualiza el inventario y registra la pérdida en el kardex
        </p>

        <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900/50">
          <p className="font-semibold text-slate-800 dark:text-white">{lote.producto}</p>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>Lote #{lote.id_lote}</span>
            <span>Caduca: {lote.fecha_caducidad}</span>
            <span>Disponible: {lote.cantidad_disponible}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Cantidad a retirar
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={lote.cantidad_disponible}
                required
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Motivo
              </label>
              <select
                value={motivo}
                onChange={(e) => setMotivo(e.target.value as MotivoMerma)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="Caducidad">Caducidad</option>
                <option value="Deterioro">Deterioro</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Observación (opcional)
            </label>
            <input
              type="text"
              maxLength={200}
              placeholder="Ej. Retiro de vitrina por vencimiento"
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-red-600/20 transition-all hover:bg-red-700 disabled:opacity-50"
            >
              {guardando ? 'Registrando...' : 'Confirmar retiro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
