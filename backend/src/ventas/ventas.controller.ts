import {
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
    return this.ventasService.findAll(idUsuarioCajero ? Number(idUsuarioCajero) : undefined);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ventasService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateVentaDto) {
    return this.ventasService.create(dto);
  }
}