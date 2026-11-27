import { BadRequestException } from '@nestjs/common';

/**
 * Convierte errores lanzados desde triggers o procedimientos MySQL mediante
 * SIGNAL SQLSTATE '45000' (errno 1644) en BadRequestException (HTTP 400).
 */
export function lanzarBadRequestSiErrorReglaMysql(
  error: unknown,
  mensajePorDefecto: string,
): void {
  const err = error as Record<string, any> | undefined;
  const driverErr = err?.driverError as Record<string, any> | undefined;

  const sqlState = err?.sqlState ?? driverErr?.sqlState;
  const errno = err?.errno ?? driverErr?.errno;

  if (sqlState === '45000' || errno === 1644) {
    const sqlMessage = err?.sqlMessage ?? driverErr?.sqlMessage;
    throw new BadRequestException(sqlMessage ?? mensajePorDefecto);
  }
}
