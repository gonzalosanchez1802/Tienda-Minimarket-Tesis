import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Compra } from './entities/compra.entity';
import { DetalleCompra } from './entities/detalle-compra.entity';
import { CreateCompraDto } from './dto/create-compra.dto';
import { lanzarBadRequestSiErrorReglaMysql } from '../common/utils/mysql-error.util';

@Injectable()
export class ComprasService {
  constructor(
    @InjectRepository(Compra)
    private readonly compraRepository: Repository<Compra>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateCompraDto, idUsuario?: number): Promise<Compra> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const usuarioFinal = idUsuario ?? dto.id_usuario;
      if (!usuarioFinal) {
        throw new BadRequestException('El usuario es requerido para registrar la compra');
      }

      // 1. Cabecera con total en 0 (se recalcula tras insertar el detalle)
      const compra = queryRunner.manager.create(Compra, {
        id_proveedor: dto.id_proveedor,
        id_usuario: usuarioFinal,
        total: 0,
      });
      const compraGuardada = await queryRunner.manager.save(Compra, compra);

      // 2. Detalle — cada INSERT dispara trg_after_insert_detalle_compra
      //    (suma stock_actual, crea lote si es perecible + inserta en movimientos_inventario)
      //    dentro de la misma transacción.
      for (const item of dto.detalles) {
        const detalle = queryRunner.manager.create(DetalleCompra, {
          id_compra: compraGuardada.id_compra,
          id_producto: item.id_producto,
          cantidad: item.cantidad,
          precio_unitario: item.precio_unitario,
          fecha_caducidad: item.fecha_caducidad ? item.fecha_caducidad.slice(0, 10) : null,
        });
        await queryRunner.manager.save(DetalleCompra, detalle);
      }

      // 3. Este schema MySQL no tiene trigger que recalcule compras.total,
      //    así que se hace explícito aquí, dentro de la misma transacción.
      const [{ total }] = await queryRunner.manager.query(
        `SELECT COALESCE(SUM(subtotal), 0) as total FROM detalle_compras WHERE id_compra = ?`,
        [compraGuardada.id_compra],
      );
      compraGuardada.total = Number(total);
      await queryRunner.manager.save(Compra, compraGuardada);

      await queryRunner.commitTransaction();

      return this.findOne(compraGuardada.id_compra);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      lanzarBadRequestSiErrorReglaMysql(error, 'Error al registrar el detalle de compra');
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(): Promise<Compra[]> {
    return this.compraRepository.find({
      relations: {detalles: true},
      order: { fecha: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Compra> {
    const compra = await this.compraRepository.findOne({
      where: { id_compra: id },
      relations: {detalles: true},
    });
    if (!compra) {
      throw new NotFoundException(`Compra con id ${id} no encontrada`);
    }
    return compra;
  }
}