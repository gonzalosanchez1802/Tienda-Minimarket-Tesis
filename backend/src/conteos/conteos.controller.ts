import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { ConteosService } from './conteos.service';
import { AbrirConteoDto } from './dto/abrir-conteo.dto';
import { RegistrarCantidadesConteoDto } from './dto/registrar-cantidades-conteo.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

interface RequestConUsuario extends Request {
  user: { id_usuario: number; rol: string };
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador')
@Controller('api/conteos')
export class ConteosController {
  constructor(private readonly conteosService: ConteosService) {}

  @Get()
  findAll() {
    return this.conteosService.findAll();
  }

  @Post('abrir')
  abrir(@Req() req: RequestConUsuario, @Body() dto: AbrirConteoDto) {
    return this.conteosService.abrir(dto, req.user.id_usuario);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.conteosService.findOne(id);
  }

  @Put(':id/cantidades')
  registrarCantidades(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RegistrarCantidadesConteoDto,
  ) {
    return this.conteosService.registrarCantidades(id, dto);
  }

  @Post(':id/cerrar')
  cerrar(@Param('id', ParseIntPipe) id: number) {
    return this.conteosService.cerrar(id);
  }
}
