import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MovimientoInventario, TipoMovimiento } from './entities/movimiento-inventario.entity';

export interface FiltroKardex {
  idProducto?: number;
  tipo?: TipoMovimiento;
  desde?: string;
  hasta?: string;
  limit?: number;
}

@Injectable()
export class KardexService {
  constructor(
    @InjectRepository(MovimientoInventario)
    private readonly movimientoRepository: Repository<MovimientoInventario>,
  ) {}

  async findAll(filtro: FiltroKardex = {}): Promise<MovimientoInventario[]> {
    const qb = this.movimientoRepository
      .createQueryBuilder('mov')
      .leftJoinAndSelect('mov.producto', 'producto')
      .leftJoinAndSelect('mov.lote', 'lote')
      .leftJoin('mov.usuario', 'usuario')
      .addSelect(['usuario.id_usuario', 'usuario.nombre_completo', 'usuario.usuario']);

    if (filtro.idProducto !== undefined) {
      qb.andWhere('mov.id_producto = :idProducto', { idProducto: filtro.idProducto });
    }
    if (filtro.tipo) {
      qb.andWhere('mov.tipo = :tipo', { tipo: filtro.tipo });
    }
    if (filtro.desde) {
      qb.andWhere('DATE(mov.fecha) >= :desde', { desde: filtro.desde.slice(0, 10) });
    }
    if (filtro.hasta) {
      qb.andWhere('DATE(mov.fecha) <= :hasta', { hasta: filtro.hasta.slice(0, 10) });
    }

    const limite = Math.min(Math.max(filtro.limit ?? 200, 1), 1000);

    return qb
      .orderBy('mov.fecha', 'DESC')
      .addOrderBy('mov.id_movimiento', 'DESC')
      .take(limite)
      .getMany();
  }
}
