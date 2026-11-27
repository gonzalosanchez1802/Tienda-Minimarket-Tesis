import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { MermasService } from './mermas.service';
import { CreateMermaDto, MotivoMerma } from './dto/create-merma.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { validarRangoFechasQuery } from '../common/utils/fecha.util';

interface RequestConUsuario extends Request {
  user: { id_usuario: number; rol: string };
}

const MOTIVOS_VALIDOS: MotivoMerma[] = ['Caducidad', 'Deterioro', 'Otro'];

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador')
@Controller('api/mermas')
export class MermasController {
  constructor(private readonly mermasService: MermasService) {}

  @Get()
  findAll(
    @Query('motivo') motivo?: string,
    @Query('id_producto') idProducto?: string,
  ) {
    if (motivo && !MOTIVOS_VALIDOS.includes(motivo as MotivoMerma)) {
      throw new BadRequestException(
        `Motivo inválido. Valores permitidos: ${MOTIVOS_VALIDOS.join(', ')}`,
      );
    }

    const parsedId = idProducto ? parseInt(idProducto, 10) : undefined;
    if (idProducto !== undefined && isNaN(parsedId as number)) {
      throw new BadRequestException('id_producto debe ser un número entero');
    }

    return this.mermasService.findAll(motivo as MotivoMerma | undefined, parsedId);
  }

  @Get('caducidad')
  obtenerResumenCaducidad(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    validarRangoFechasQuery(desde, hasta);
    return this.mermasService.obtenerResumenCaducidad(desde, hasta);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mermasService.findOne(id);
  }

  @Post()
  create(@Req() req: RequestConUsuario, @Body() dto: CreateMermaDto) {
    return this.mermasService.create(dto, req.user.id_usuario);
  }
}
