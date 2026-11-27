import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { VentasService } from './ventas.service';
import { CreateVentaDto } from './dto/create-venta.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

interface RequestConUsuario extends Request {
  user: { id_usuario: number; rol: string };
}

// Vender es tarea de ambos roles; el filtrado por cajero se fuerza abajo
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador', 'Cajero')
@Controller('api/ventas')
export class VentasController {
  constructor(private readonly ventasService: VentasService) {}

  @Get()
  findAll(@Req() req: RequestConUsuario, @Query('id_usuario_cajero') idUsuarioCajero?: string) {
    // Un Cajero NUNCA ve ventas de otro, sin importar lo que mande el query param
    if (req.user.rol === 'Cajero') {
      return this.ventasService.findAll(req.user.id_usuario);
    }
    const parsedId = idUsuarioCajero ? parseInt(idUsuarioCajero, 10) : undefined;
    return this.ventasService.findAll(
      parsedId !== undefined && !isNaN(parsedId) ? parsedId : undefined,
    );
  }

  @Get(':id')
  async findOne(@Req() req: RequestConUsuario, @Param('id', ParseIntPipe) id: number) {
    const venta = await this.ventasService.findOne(id);

    // Un Cajero solo puede consultar sus propias ventas (evita IDOR)
    if (req.user.rol === 'Cajero' && venta.id_usuario_cajero !== req.user.id_usuario) {
      throw new ForbiddenException('No tiene permiso para consultar ventas de otro cajero');
    }

    return venta;
  }

  @Post()
  create(@Req() req: RequestConUsuario, @Body() dto: CreateVentaDto) {
    // Si es Cajero, forzar que id_usuario_cajero sea req.user.id_usuario (evita suplantación).
    // Si es Administrador, usa dto.id_usuario_cajero si fue indicado, o req.user.id_usuario por defecto.
    const idUsuarioCajero =
      req.user.rol === 'Cajero' || !dto.id_usuario_cajero
        ? req.user.id_usuario
        : dto.id_usuario_cajero;

    return this.ventasService.create(dto, idUsuarioCajero);
  }
}