import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Merma } from './entities/merma.entity';
import { CreateMermaDto, MotivoMerma } from './dto/create-merma.dto';
import { lanzarBadRequestSiErrorReglaMysql } from '../common/utils/mysql-error.util';

export interface MermaCaducidadItem {
  id_merma: number;
  fecha: Date;
  producto: string;
  categoria: string | null;
  cantidad: number;
  costo_unitario: number;
  perdida: number;
  id_usuario: number;
}

export interface ResumenCaducidad {
  total_perdida_caducidad: number;
  total_unidades_retiradas: number;
  registros: MermaCaducidadItem[];
}

@Injectable()
export class MermasService {
  constructor(
    @InjectRepository(Merma)
    private readonly mermaRepository: Repository<Merma>,
    private readonly dataSource: DataSource,
  ) {}

  private crearQueryBase() {
    return this.mermaRepository
      .createQueryBuilder('merma')
      .leftJoinAndSelect('merma.producto', 'producto')
      .leftJoinAndSelect('merma.lote', 'lote')
      .leftJoin('merma.usuario', 'usuario')
      .addSelect(['usuario.id_usuario', 'usuario.nombre_completo', 'usuario.usuario']);
  }

  async create(dto: CreateMermaDto, idUsuario: number): Promise<Merma> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let idProducto = dto.id_producto;
      if (idProducto === undefined) {
        const [lote]: any[] = await queryRunner.manager.query(
          `SELECT id_producto FROM lotes WHERE id_lote = ?`,
          [dto.id_lote],
        );
        if (!lote) {
          throw new NotFoundException(`Lote con id ${dto.id_lote} no encontrado`);
        }
        idProducto = Number(lote.id_producto);
      }

      // trg_before_insert_merma valida disponibilidad, caducidad y asigna costo_unitario.
      // trg_after_insert_merma descuenta el lote, stock_actual y registra el movimiento en kardex.
      const merma = queryRunner.manager.create(Merma, {
        id_lote: dto.id_lote,
        id_producto: idProducto,
        cantidad: dto.cantidad,
        motivo: dto.motivo ?? 'Caducidad',
        id_usuario: idUsuario,
        observacion: dto.observacion ?? null,
      });

      const guardada = await queryRunner.manager.save(Merma, merma);
      await queryRunner.commitTransaction();

      return this.findOne(guardada.id_merma);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      lanzarBadRequestSiErrorReglaMysql(error, 'No se pudo registrar la merma');
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(motivo?: MotivoMerma, idProducto?: number): Promise<Merma[]> {
    const qb = this.crearQueryBase();

    if (motivo) {
      qb.andWhere('merma.motivo = :motivo', { motivo });
    }
    if (idProducto !== undefined) {
      qb.andWhere('merma.id_producto = :idProducto', { idProducto });
    }

    return qb.orderBy('merma.fecha', 'DESC').addOrderBy('merma.id_merma', 'DESC').getMany();
  }

  async findOne(id: number): Promise<Merma> {
    const merma = await this.crearQueryBase()
      .where('merma.id_merma = :id', { id })
      .getOne();

    if (!merma) {
      throw new NotFoundException(`Merma con id ${id} no encontrada`);
    }
    return merma;
  }

  async obtenerResumenCaducidad(desde?: string, hasta?: string): Promise<ResumenCaducidad> {
    const condiciones: string[] = [];
    const params: any[] = [];

    if (desde) {
      condiciones.push('DATE(fecha) >= ?');
      params.push(desde.slice(0, 10));
    }
    if (hasta) {
      condiciones.push('DATE(fecha) <= ?');
      params.push(hasta.slice(0, 10));
    }

    const whereSql = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    const rows: any[] = await this.dataSource.query(
      `SELECT id_merma, fecha, producto, categoria, cantidad, costo_unitario, perdida, id_usuario
         FROM v_mermas_caducidad
         ${whereSql}
        ORDER BY fecha DESC, id_merma DESC`,
      params,
    );

    const registros: MermaCaducidadItem[] = rows.map((r) => ({
      id_merma: Number(r.id_merma),
      fecha: r.fecha,
      producto: r.producto,
      categoria: r.categoria ?? null,
      cantidad: Number(r.cantidad),
      costo_unitario: Number(r.costo_unitario),
      perdida: Number(r.perdida),
      id_usuario: Number(r.id_usuario),
    }));

    const totalPerdida = Number(
      registros.reduce((acc, item) => acc + item.perdida, 0).toFixed(2),
    );
    const totalUnidades = Number(
      registros.reduce((acc, item) => acc + item.cantidad, 0).toFixed(2),
    );

    return {
      total_perdida_caducidad: totalPerdida,
      total_unidades_retiradas: totalUnidades,
      registros,
    };
  }
}
