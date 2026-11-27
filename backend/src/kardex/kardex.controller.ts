import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { KardexService } from './kardex.service';
import { TipoMovimiento } from './entities/movimiento-inventario.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { validarRangoFechasQuery } from '../common/utils/fecha.util';

const TIPOS_VALIDOS: TipoMovimiento[] = [
  'Entrada',
  'Salida',
  'Merma',
  'Ajuste',
  'Stock inicial',
];

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador')
@Controller('api/kardex')
export class KardexController {
  constructor(private readonly kardexService: KardexService) {}

  @Get()
  findAll(
    @Query('id_producto') idProducto?: string,
    @Query('tipo') tipo?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedId = idProducto ? parseInt(idProducto, 10) : undefined;
    if (idProducto !== undefined && isNaN(parsedId as number)) {
      throw new BadRequestException('id_producto debe ser un número entero');
    }

    if (tipo && !TIPOS_VALIDOS.includes(tipo as TipoMovimiento)) {
      throw new BadRequestException(
        `Tipo inválido. Valores permitidos: ${TIPOS_VALIDOS.join(', ')}`,
      );
    }

    validarRangoFechasQuery(desde, hasta);

    const parsedLimit = limit ? parseInt(limit, 10) : undefined;
    if (limit !== undefined && isNaN(parsedLimit as number)) {
      throw new BadRequestException('limit debe ser un número entero');
    }

    return this.kardexService.findAll({
      idProducto: parsedId,
      tipo: tipo as TipoMovimiento | undefined,
      desde,
      hasta,
      limit: parsedLimit,
    });
  }

  @Get('producto/:idProducto')
  findByProducto(
    @Param('idProducto', ParseIntPipe) idProducto: number,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? parseInt(limit, 10) : undefined;
    if (limit !== undefined && isNaN(parsedLimit as number)) {
      throw new BadRequestException('limit debe ser un número entero');
    }

    return this.kardexService.findAll({ idProducto, limit: parsedLimit });
  }
}
