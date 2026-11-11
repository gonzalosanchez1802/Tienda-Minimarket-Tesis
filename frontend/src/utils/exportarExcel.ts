import * as XLSX from 'xlsx';

/**
 * Exporta un array de objetos planos a un archivo .xlsx descargable.
 * Cada key del objeto se vuelve el encabezado de columna, en el orden
 * en que aparece en el primer elemento del array.
 *
 * @param datos       Filas a exportar (array de objetos "planos": string | number | boolean)
 * @param nombreBase  Nombre del archivo sin extensión (se le agrega la fecha automáticamente)
 * @param nombreHoja  Nombre de la hoja dentro del libro de Excel
 */
export function exportarExcel<T extends Record<string, unknown>>(
  datos: T[],
  nombreBase: string,
  nombreHoja = 'Hoja1',
): void {
  if (!datos || datos.length === 0) {
    alert('No hay datos para exportar con los filtros actuales');
    return;
  }

  const hoja = XLSX.utils.json_to_sheet(datos);

  // Ancho de columna aproximado según el contenido más largo de cada una,
  // para que no salga todo apretado en 8 caracteres por defecto
  const anchos = Object.keys(datos[0]).map((clave) => {
    const largoMaximo = datos.reduce((max, fila) => {
      const valor = String(fila[clave] ?? '');
      return Math.max(max, valor.length);
    }, clave.length);
    return { wch: Math.min(Math.max(largoMaximo + 2, 10), 40) };
  });
  hoja['!cols'] = anchos;

  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, nombreHoja);

  const fechaSufijo = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  XLSX.writeFile(libro, `${nombreBase}_${fechaSufijo}.xlsx`);
}