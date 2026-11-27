import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { EstadoLote, LotesService } from './lotes.service';
import { UpdateUmbralDto } from './dto/update-umbral.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

const ESTADOS_VALIDOS: EstadoLote[] = ['Vencido', 'Por vencer', 'Vigente'];

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador', 'Cajero')
@Controller('api/lotes')
export class LotesController {
  constructor(private readonly lotesService: LotesService) {}

  @Get()
  findAll(
    @Query('id_producto') idProducto?: string,
    @Query('solo_disponibles') soloDisponibles?: string,
  ) {
    const parsedId = idProducto ? parseInt(idProducto, 10) : undefined;
    if (idProducto !== undefined && isNaN(parsedId as number)) {
      throw new BadRequestException('id_producto debe ser un número entero');
    }

    const soloDisp = soloDisponibles === undefined ? true : soloDisponibles !== 'false';
    return this.lotesService.findAll(parsedId, soloDisp);
  }

  @Get('alertas/resumen')
  obtenerResumenAlertas() {
    return this.lotesService.obtenerResumenAlertas();
  }

  @Get('alertas')
  obtenerAlertas(
    @Query('estado') estado?: string,
    @Query('id_producto') idProducto?: string,
  ) {
    if (estado && !ESTADOS_VALIDOS.includes(estado as EstadoLote)) {
      throw new BadRequestException(
        `Estado inválido. Valores permitidos: ${ESTADOS_VALIDOS.join(', ')}`,
      );
    }

    const parsedId = idProducto ? parseInt(idProducto, 10) : undefined;
    if (idProducto !== undefined && isNaN(parsedId as number)) {
      throw new BadRequestException('id_producto debe ser un número entero');
    }

    return this.lotesService.obtenerAlertas(estado as EstadoLote | undefined, parsedId);
  }

  @Get('umbral')
  obtenerUmbralAlerta() {
    return this.lotesService.obtenerUmbralAlerta();
  }

  @Roles('Administrador')
  @Put('umbral')
  actualizarUmbralAlerta(@Body() dto: UpdateUmbralDto) {
    return this.lotesService.actualizarUmbralAlerta(dto.umbral_alerta_dias);
  }

  @Roles('Administrador')
  @Get('inconsistencias')
  obtenerInconsistencias() {
    return this.lotesService.obtenerInconsistencias();
  }

  @Get('producto/:idProducto/stock-vigente')
  obtenerStockVigenteProducto(@Param('idProducto', ParseIntPipe) idProducto: number) {
    return this.lotesService.obtenerStockVigenteProducto(idProducto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.lotesService.findOne(id);
  }
}
