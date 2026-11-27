import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportesService } from './reportes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { validarRangoFechasQuery } from '../common/utils/fecha.util';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador')
@Controller('api/reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('inventario-valorizado')
  obtenerInventarioValorizado() {
    return this.reportesService.obtenerInventarioValorizado();
  }

  @Get('indicadores')
  obtenerIndicadores(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    validarRangoFechasQuery(desde, hasta);
    return this.reportesService.obtenerIndicadores(desde, hasta);
  }

  @Get('operaciones-diarias')
  obtenerOperacionesDiarias(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    validarRangoFechasQuery(desde, hasta);
    return this.reportesService.obtenerOperacionesDiarias(desde, hasta);
  }
}
