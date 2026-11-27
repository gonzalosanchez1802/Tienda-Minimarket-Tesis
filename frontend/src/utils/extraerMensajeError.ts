export function extraerMensajeError(err: unknown, respaldo: string): string {
  const msg = (err as any)?.response?.data?.message;
  if (Array.isArray(msg)) {
    return msg.join('. ');
  }
  if (typeof msg === 'string' && msg.trim()) {
    return msg;
  }
  return respaldo;
}
