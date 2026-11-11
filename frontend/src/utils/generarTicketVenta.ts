// Cambia esto por el nombre real de tu bodega (o muevelo a una variable de entorno
// si necesitas que sea configurable desde Ajustes mas adelante).
const NOMBRE_TIENDA = 'Bodega ERP';
const DIRECCION_TIENDA = 'Av. Principal 123, Lima';

export interface TicketVentaItem {
  nombre: string;
  cantidad: number;
  precio_unitario: number;
}

export interface TicketVentaData {
  id_venta: number;
  fecha: string | Date;
  cajero: string;
  tipo_comprobante: string;
  items: TicketVentaItem[];
  total: number;
}

function escapeHtml(texto: string): string {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function formatearFecha(fecha: string | Date): string {
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return d.toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function construirHtmlTicket(data: TicketVentaData): string {
  const filas = data.items
    .map((item) => {
      const subtotal = item.cantidad * item.precio_unitario;
      return `
        <tr class="fila-producto">
          <td colspan="4" class="nombre">${escapeHtml(item.nombre)}</td>
        </tr>
        <tr>
          <td class="cant">${item.cantidad}</td>
          <td class="x">x</td>
          <td class="precio-unit">S/ ${item.precio_unitario.toFixed(2)}</td>
          <td class="subtotal">S/ ${subtotal.toFixed(2)}</td>
        </tr>`;
    })
    .join('');

  const totalItems = data.items.reduce((acc, i) => acc + i.cantidad, 0);

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<title>Ticket #${data.id_venta}</title>
<style>
  @page { size: 80mm auto; margin: 0; }
  * { box-sizing: border-box; }
  body {
    width: 72mm;
    margin: 0 auto;
    padding: 4mm 3mm;
    font-family: 'Courier New', Courier, monospace;
    font-size: 11px;
    line-height: 1.4;
    color: #000;
  }
  .centro { text-align: center; }
  .nombre-tienda { font-size: 15px; font-weight: 700; letter-spacing: 0.5px; }
  .direccion { font-size: 10px; color: #333; }
  .separador { border-top: 1px dashed #000; margin: 6px 0; }
  .fila-info { display: flex; justify-content: space-between; font-size: 10.5px; }
  table { width: 100%; border-collapse: collapse; margin-top: 4px; }
  .nombre { font-weight: 600; padding-top: 4px; font-size: 11px; }
  .cant { width: 18%; text-align: left; }
  .x { width: 8%; text-align: left; color: #555; }
  .precio-unit { width: 32%; text-align: left; }
  .subtotal { width: 42%; text-align: right; font-weight: 600; }
  .fila-total { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; margin-top: 4px; }
  .fila-subinfo { display: flex; justify-content: space-between; font-size: 10.5px; color: #333; }
  .footer { margin-top: 10px; font-size: 10.5px; }
  .gracias { font-weight: 700; font-size: 12px; margin-top: 2px; }
</style>
</head>
<body>
  <div class="centro">
    <div class="nombre-tienda">${escapeHtml(NOMBRE_TIENDA)}</div>
    <div class="direccion">${escapeHtml(DIRECCION_TIENDA)}</div>
  </div>

  <div class="separador"></div>

  <div class="fila-info"><span>${data.tipo_comprobante}</span><span>N ${String(data.id_venta).padStart(6, '0')}</span></div>
  <div class="fila-info"><span>Fecha</span><span>${formatearFecha(data.fecha)}</span></div>
  <div class="fila-info"><span>Cajero</span><span>${escapeHtml(data.cajero)}</span></div>

  <div class="separador"></div>

  <table>
    <tbody>
      ${filas}
    </tbody>
  </table>

  <div class="separador"></div>

  <div class="fila-subinfo"><span>N de items</span><span>${totalItems}</span></div>
  <div class="fila-total"><span>TOTAL</span><span>S/ ${data.total.toFixed(2)}</span></div>

  <div class="separador"></div>

  <div class="centro footer">
    <div class="gracias">Gracias por su compra!</div>
    <div>Conserve este comprobante</div>
  </div>
</body>
</html>`;
}

/**
 * Arma el HTML del ticket, lo inyecta en un iframe oculto y dispara el
 * dialogo de impresion nativo del navegador. El iframe se limpia solo
 * al terminar (evento 'afterprint', con un timeout de respaldo).
 */
export function generarTicketVenta(data: TicketVentaData): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const limpiar = () => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    limpiar();
    return;
  }

  doc.open();
  doc.write(construirHtmlTicket(data));
  doc.close();

  iframe.onload = () => {
    const ventana = iframe.contentWindow;
    if (!ventana) {
      limpiar();
      return;
    }
    ventana.addEventListener('afterprint', limpiar);
    ventana.focus();
    ventana.print();
  };

  // Respaldo por si el navegador no dispara 'afterprint' (algunos casos de Safari/iOS)
  setTimeout(limpiar, 8000);
}