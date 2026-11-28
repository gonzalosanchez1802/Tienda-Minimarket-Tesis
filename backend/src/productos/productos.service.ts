import { Injectable, NotFoundException, ConflictException, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Producto } from './entities/producto.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';

export type EstadoProducto = 'activos' | 'desactivados' | 'todos';
export type ProductoConStockVigente = Producto & { stock_vigente: number };

@Injectable()
export class ProductosService implements OnModuleInit {
  private readonly logger = new Logger(ProductosService.name);

  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  async onModuleInit() {
    try {
      await this.productoRepository.manager.query(`
        ALTER TABLE productos ADD COLUMN costo_unitario DECIMAL(12,2) NULL AFTER precio_compra
      `);
      await this.productoRepository.manager.query(`
        UPDATE productos SET costo_unitario = COALESCE(costo_estudio, precio_compra) WHERE costo_unitario IS NULL
      `);
      this.logger.log('Columna costo_unitario verificada/agregada en la tabla productos.');
    } catch {
      // Ignorar si la columna ya existe en la base de datos (error ER_DUP_FIELDNAME)
    }
  }

  private async buscarEntidad(id: number, conCategoria = false): Promise<Producto> {
    const producto = await this.productoRepository.findOne({
      where: { id_producto: id },
      relations: conCategoria ? { categoria: true } : undefined,
    });
    if (!producto) {
      throw new NotFoundException(`Producto con id ${id} no encontrado`);
    }
    return producto;
  }

  /**
   * Calcula stock_vigente para cada producto:
   * - No perecibles: igual a stock_actual.
   * - Perecibles: suma de lotes con cantidad_disponible > 0 y fecha_caducidad >= fn_hoy_lima().
   */
  private async adjuntarStockVigente(productos: Producto[]): Promise<ProductoConStockVigente[]> {
    if (productos.length === 0) return [];

    const idsPerecibles = productos
      .filter((p) => p.es_perecible)
      .map((p) => p.id_producto);

    const vigentePorProducto = new Map<number, number>();

    if (idsPerecibles.length > 0) {
      const placeholders = idsPerecibles.map(() => '?').join(', ');
      const rows: any[] = await this.productoRepository.manager.query(
        `SELECT id_producto,
                COALESCE(SUM(cantidad_disponible), 0) AS stock_vigente
           FROM lotes
          WHERE id_producto IN (${placeholders})
            AND cantidad_disponible > 0
            AND fecha_caducidad >= fn_hoy_lima()
          GROUP BY id_producto`,
        idsPerecibles,
      );

      for (const r of rows) {
        vigentePorProducto.set(Number(r.id_producto), Number(r.stock_vigente));
      }
    }

    return productos.map((p) => ({
      ...p,
      stock_vigente: p.es_perecible
        ? (vigentePorProducto.get(p.id_producto) ?? 0)
        : p.stock_actual,
    }));
  }

  async create(dto: CreateProductoDto): Promise<ProductoConStockVigente> {
    if (dto.codigo_barras) {
      const existente = await this.productoRepository.findOne({
        where: { codigo_barras: dto.codigo_barras },
      });
      if (existente) {
        throw new ConflictException('Ya existe un producto con ese código de barras');
      }
    }
    const producto = this.productoRepository.create(dto);
    const guardado = await this.productoRepository.save(producto);
    const recargado = await this.buscarEntidad(guardado.id_producto, true);
    const [enriquecido] = await this.adjuntarStockVigente([recargado]);
    return enriquecido;
  }

  async findAll(
    q?: string,
    estado: EstadoProducto = 'activos',
  ): Promise<ProductoConStockVigente[]> {
    const activoFiltro = estado === 'todos' ? undefined : estado === 'desactivados' ? false : true;

    let lista: Producto[];
    if (q) {
      const condiciones: Array<Record<string, any>> = [
        { nombre: Like(`%${q}%`) },
        { codigo_barras: Like(`%${q}%`) },
      ];
      if (activoFiltro !== undefined) {
        condiciones.forEach((c) => (c.activo = activoFiltro));
      }
      lista = await this.productoRepository.find({
        where: condiciones,
        relations: { categoria: true },
        order: { nombre: 'ASC' },
      });
    } else {
      lista = await this.productoRepository.find({
        where: activoFiltro !== undefined ? { activo: activoFiltro } : {},
        relations: { categoria: true },
        order: { nombre: 'ASC' },
      });
    }

    return this.adjuntarStockVigente(lista);
  }

  async findOne(id: number): Promise<ProductoConStockVigente> {
    const producto = await this.buscarEntidad(id, true);
    const [enriquecido] = await this.adjuntarStockVigente([producto]);
    return enriquecido;
  }

  async findByCodigoBarras(codigo: string): Promise<ProductoConStockVigente | null> {
    const producto = await this.productoRepository.findOne({
      where: { codigo_barras: codigo },
      relations: { categoria: true },
    });
    if (!producto) return null;
    const [enriquecido] = await this.adjuntarStockVigente([producto]);
    return enriquecido;
  }

  async update(id: number, dto: UpdateProductoDto): Promise<ProductoConStockVigente> {
    const producto = await this.buscarEntidad(id);

    if (dto.codigo_barras && dto.codigo_barras !== producto.codigo_barras) {
      const existente = await this.productoRepository.findOne({
        where: { codigo_barras: dto.codigo_barras },
      });
      if (existente) {
        throw new ConflictException('Ya existe un producto con ese código de barras');
      }
    }

    Object.assign(producto, dto);
    const guardado = await this.productoRepository.save(producto);
    const recargado = await this.buscarEntidad(guardado.id_producto, true);
    const [enriquecido] = await this.adjuntarStockVigente([recargado]);
    return enriquecido;
  }

  // Baja lógica: nunca se borra un producto físicamente (rompería historial de ventas/compras)
  async remove(id: number): Promise<void> {
    const producto = await this.buscarEntidad(id);
    producto.activo = false;
    await this.productoRepository.save(producto);
  }
}