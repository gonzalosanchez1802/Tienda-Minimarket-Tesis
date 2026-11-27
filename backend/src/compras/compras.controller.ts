import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { ComprasService } from './compras.service';
import { CreateCompraDto } from './dto/create-compra.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

interface RequestConUsuario extends Request {
  user: { id_usuario: number; rol: string };
}

// Compras es exclusivo del dueño: todo el controller requiere Administrador
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador')
@Controller('api/compras')
export class ComprasController {
  constructor(private readonly comprasService: ComprasService) {}

  @Get()
  findAll() {
    return this.comprasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.comprasService.findOne(id);
  }

  @Post()
  create(@Req() req: RequestConUsuario, @Body() dto: CreateCompraDto) {
    const idUsuario = req.user?.id_usuario ?? dto.id_usuario;
    return this.comprasService.create(dto, idUsuario);
  }
}