import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Venta } from './entities/venta.entity';
import { DetalleVenta } from './entities/detalle-venta.entity';
import { CreateVentaDto } from './dto/create-venta.dto';
import { lanzarBadRequestSiErrorReglaMysql } from '../common/utils/mysql-error.util';

@Injectable()
export class VentasService {
  constructor(
    @InjectRepository(Venta)
    private readonly ventaRepository: Repository<Venta>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateVentaDto, idUsuarioCajero?: number): Promise<Venta> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const cajeroFinal = idUsuarioCajero ?? dto.id_usuario_cajero;
      if (!cajeroFinal) {
        throw new BadRequestException('El usuario cajero es requerido para registrar la venta');
      }

      // 1. Cabecera con total en 0 (se recalcula tras insertar el detalle)
      const venta = queryRunner.manager.create(Venta, {
        id_cliente: dto.id_cliente ?? 1,
        id_usuario_cajero: cajeroFinal,
        tipo_comprobante: dto.tipo_comprobante ?? 'Nota',
        total: 0,
      });
      const ventaGuardada = await queryRunner.manager.save(Venta, venta);

      // 2. Detalle — cada INSERT dispara trg_after_insert_detalle_venta:
      //    resta stock_actual, inserta en movimientos_inventario, y lanza
      //    SIGNAL SQLSTATE '45000' si el stock es insuficiente (capturado abajo).
      for (const item of dto.detalles) {
        const detalle = queryRunner.manager.create(DetalleVenta, {
          id_venta: ventaGuardada.id_venta,
          id_producto: item.id_producto,
          cantidad: item.cantidad,
          precio_unitario: item.precio_unitario,
        });
        await queryRunner.manager.save(DetalleVenta, detalle);
      }

      // 3. Recalcular total (no hay trigger que lo haga automáticamente)
      const [{ total }] = await queryRunner.manager.query(
        `SELECT COALESCE(SUM(subtotal), 0) as total FROM detalle_ventas WHERE id_venta = ?`,
        [ventaGuardada.id_venta],
      );
      ventaGuardada.total = Number(total);
      await queryRunner.manager.save(Venta, ventaGuardada);

      await queryRunner.commitTransaction();

      return this.findOne(ventaGuardada.id_venta);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      lanzarBadRequestSiErrorReglaMysql(error, 'Stock insuficiente para completar la venta');
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(idUsuarioCajero?: number): Promise<Venta[]> {
    return this.ventaRepository.find({
      where: idUsuarioCajero ? { id_usuario_cajero: idUsuarioCajero } : {},
      relations: { detalles: true },
      order: { fecha: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Venta> {
    const venta = await this.ventaRepository.findOne({
      where: { id_venta: id },
      relations: { detalles: true },
    });
    if (!venta) {
      throw new NotFoundException(`Venta con id ${id} no encontrada`);
    }
    return venta;
  }
}