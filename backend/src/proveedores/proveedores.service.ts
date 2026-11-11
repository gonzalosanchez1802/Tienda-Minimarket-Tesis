import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Proveedor } from './entities/proveedor.entity';
import { CreateProveedorDto } from './dto/create-proveedor.dto';
import { UpdateProveedorDto } from './dto/update-proveedor.dto';

export type EstadoProveedor = 'activos' | 'desactivados' | 'todos';

@Injectable()
export class ProveedoresService {
  constructor(
    @InjectRepository(Proveedor)
    private readonly proveedorRepository: Repository<Proveedor>,
  ) {}

  async create(dto: CreateProveedorDto): Promise<Proveedor> {
    const proveedor = this.proveedorRepository.create(dto);
    return this.proveedorRepository.save(proveedor);
  }

  async findAll(q?: string, estado: EstadoProveedor = 'activos'): Promise<Proveedor[]> {
    const activoFiltro = estado === 'todos' ? undefined : estado === 'desactivados' ? false : true;

    if (q) {
      const condiciones: Array<Record<string, any>> = [
        { nombre: Like(`%${q}%`) },
        { ruc_dni: Like(`%${q}%`) },
      ];
      if (activoFiltro !== undefined) {
        condiciones.forEach((c) => (c.activo = activoFiltro));
      }
      return this.proveedorRepository.find({ where: condiciones, order: { nombre: 'ASC' } });
    }

    return this.proveedorRepository.find({
      where: activoFiltro !== undefined ? { activo: activoFiltro } : {},
      order: { nombre: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Proveedor> {
    const proveedor = await this.proveedorRepository.findOne({
      where: { id_proveedor: id },
    });
    if (!proveedor) {
      throw new NotFoundException(`Proveedor con id ${id} no encontrado`);
    }
    return proveedor;
  }

  async update(id: number, dto: UpdateProveedorDto): Promise<Proveedor> {
    const proveedor = await this.findOne(id);
    Object.assign(proveedor, dto);
    return this.proveedorRepository.save(proveedor);
  }

  // Baja lógica: un proveedor nunca se borra físicamente (rompería historial de compras)
  async remove(id: number): Promise<void> {
    const proveedor = await this.findOne(id);
    proveedor.activo = false;
    await this.proveedorRepository.save(proveedor);
  }
}