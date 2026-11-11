import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Producto } from './entities/producto.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';

export type EstadoProducto = 'activos' | 'desactivados' | 'todos';

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  async create(dto: CreateProductoDto): Promise<Producto> {
    if (dto.codigo_barras) {
      const existente = await this.productoRepository.findOne({
        where: { codigo_barras: dto.codigo_barras },
      });
      if (existente) {
        throw new ConflictException('Ya existe un producto con ese código de barras');
      }
    }
    const producto = this.productoRepository.create(dto);
    return this.productoRepository.save(producto);
  }

  async findAll(q?: string, estado: EstadoProducto = 'activos'): Promise<Producto[]> {
    const activoFiltro = estado === 'todos' ? undefined : estado === 'desactivados' ? false : true;

    if (q) {
      const condiciones: Array<Record<string, any>> = [
        { nombre: Like(`%${q}%`) },
        { codigo_barras: Like(`%${q}%`) },
      ];
      if (activoFiltro !== undefined) {
        condiciones.forEach((c) => (c.activo = activoFiltro));
      }
      return this.productoRepository.find({ where: condiciones, order: { nombre: 'ASC' } });
    }

    return this.productoRepository.find({
      where: activoFiltro !== undefined ? { activo: activoFiltro } : {},
      order: { nombre: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Producto> {
    const producto = await this.productoRepository.findOne({
      where: { id_producto: id },
    });
    if (!producto) {
      throw new NotFoundException(`Producto con id ${id} no encontrado`);
    }
    return producto;
  }

  async findByCodigoBarras(codigo: string): Promise<Producto | null> {
    return this.productoRepository.findOne({ where: { codigo_barras: codigo } });
  }

  async update(id: number, dto: UpdateProductoDto): Promise<Producto> {
    const producto = await this.findOne(id);

    if (dto.codigo_barras && dto.codigo_barras !== producto.codigo_barras) {
      const existente = await this.productoRepository.findOne({
        where: { codigo_barras: dto.codigo_barras },
      });
      if (existente) {
        throw new ConflictException('Ya existe un producto con ese código de barras');
      }
    }

    Object.assign(producto, dto);
    return this.productoRepository.save(producto);
  }

  // Baja lógica: nunca se borra un producto físicamente (rompería historial de ventas/compras)
  async remove(id: number): Promise<void> {
    const producto = await this.findOne(id);
    producto.activo = false;
    await this.productoRepository.save(producto);
  }
}