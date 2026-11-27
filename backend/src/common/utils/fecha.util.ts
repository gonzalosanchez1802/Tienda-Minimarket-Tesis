import { BadRequestException } from '@nestjs/common';

const FECHA_YYYY_MM_DD = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Valida parámetros de query `desde` y `hasta` en formato YYYY-MM-DD.
 */
export function validarRangoFechasQuery(desde?: string, hasta?: string): void {
  if (desde !== undefined && !FECHA_YYYY_MM_DD.test(desde)) {
    throw new BadRequestException('desde debe tener formato YYYY-MM-DD');
  }
  if (hasta !== undefined && !FECHA_YYYY_MM_DD.test(hasta)) {
    throw new BadRequestException('hasta debe tener formato YYYY-MM-DD');
  }
}
