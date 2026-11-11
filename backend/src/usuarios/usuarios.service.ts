import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from './entities/usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  async create(dto: CreateUsuarioDto): Promise<Omit<Usuario, 'password_hash'>> {
    const existente = await this.usuarioRepository.findOne({
      where: { usuario: dto.usuario },
    });
    if (existente) {
      throw new ConflictException('Ese nombre de usuario ya está en uso');
    }

    const password_hash = await bcrypt.hash(dto.password, 10);

    const usuario = this.usuarioRepository.create({
      nombre_completo: dto.nombre_completo,
      usuario: dto.usuario,
      password_hash,
      id_rol: dto.id_rol,
      activo: dto.activo ?? true,
    });

    const guardado = await this.usuarioRepository.save(usuario);
    return this.findOne(guardado.id_usuario);
  }

  async findAll(): Promise<Omit<Usuario, 'password_hash'>[]> {
    const usuarios = await this.usuarioRepository.find({
      relations: { rol: true },
      order: { nombre_completo: 'ASC' },
    });
    return usuarios.map(({ password_hash, ...resto }) => resto);
  }

  async findOne(id: number): Promise<Omit<Usuario, 'password_hash'>> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: id },
      relations: { rol: true },
    });
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    const { password_hash, ...resto } = usuario;
    return resto;
  }

  async update(id: number, dto: UpdateUsuarioDto): Promise<Omit<Usuario, 'password_hash'>> {
    const usuario = await this.usuarioRepository.findOne({ where: { id_usuario: id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }

    if (dto.usuario && dto.usuario !== usuario.usuario) {
      const existente = await this.usuarioRepository.findOne({
        where: { usuario: dto.usuario },
      });
      if (existente) {
        throw new ConflictException('Ese nombre de usuario ya está en uso');
      }
      usuario.usuario = dto.usuario;
    }

    if (dto.nombre_completo) usuario.nombre_completo = dto.nombre_completo;
    if (dto.id_rol) usuario.id_rol = dto.id_rol;
    if (dto.activo !== undefined) usuario.activo = dto.activo;
    if (dto.password) usuario.password_hash = await bcrypt.hash(dto.password, 10);

    await this.usuarioRepository.save(usuario);
    return this.findOne(id);
  }

  // Baja lógica: nunca se borra un usuario físicamente (rompería historial de ventas/compras)
  async remove(id: number): Promise<void> {
    const usuario = await this.usuarioRepository.findOne({ where: { id_usuario: id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    usuario.activo = false;
    await this.usuarioRepository.save(usuario);
  }
}