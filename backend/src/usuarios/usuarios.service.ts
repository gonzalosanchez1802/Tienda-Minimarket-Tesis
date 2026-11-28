import { ConflictException, Injectable, NotFoundException, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from './entities/usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

@Injectable()
export class UsuariosService implements OnModuleInit {
  private readonly logger = new Logger(UsuariosService.name);

  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  async onModuleInit() {
    await this.seedInicial();
  }

  async seedInicial() {
    try {
      // 1. Roles del sistema
      await this.usuarioRepository.manager.query(`
        INSERT INTO roles (id_rol, nombre) VALUES 
        (1, 'Administrador'),
        (2, 'Cajero')
        ON DUPLICATE KEY UPDATE nombre = VALUES(nombre)
      `);

      // 2. Cliente predeterminado (requerido por FK de ventas)
      await this.usuarioRepository.manager.query(`
        INSERT INTO clientes (id_cliente, nombre, documento, tipo_documento, telefono) VALUES
        (1, 'Público en General', '00000000', 'DNI', NULL)
        ON DUPLICATE KEY UPDATE nombre = VALUES(nombre)
      `);

      // 3. Proveedor inicial de ejemplo (requerido para compras)
      await this.usuarioRepository.manager.query(`
        INSERT INTO proveedores (id_proveedor, nombre, ruc_dni, telefono, direccion, activo) VALUES
        (1, 'Distribuidora Central S.A.', '20123456789', '987654321', 'Av. Principal 123', 1)
        ON DUPLICATE KEY UPDATE nombre = VALUES(nombre)
      `);

      // 4. Si no hay usuarios registrados, crearlos automáticamente
      const count = await this.usuarioRepository.count();
      if (count === 0) {
        this.logger.log('Sembrando usuarios iniciales automáticos (admin y cajero)...');
        const passAdmin = await bcrypt.hash('admin123', 10);
        const passCajero = await bcrypt.hash('cajero123', 10);

        await this.usuarioRepository.manager.query(`
          INSERT INTO usuarios (id_usuario, nombre_completo, usuario, password_hash, id_rol, activo) VALUES
          (1, 'Administrador del Sistema', 'admin', ?, 1, 1),
          (2, 'Cajero de Turno', 'cajero', ?, 2, 1)
          ON DUPLICATE KEY UPDATE 
            nombre_completo = VALUES(nombre_completo),
            password_hash = VALUES(password_hash),
            id_rol = VALUES(id_rol),
            activo = VALUES(activo)
        `, [passAdmin, passCajero]);
        this.logger.log('Usuarios iniciales creados exitosamente.');
      }
    } catch (err: any) {
      this.logger.warn(`Auto-seed inicial: ${err.message}`);
    }
  }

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