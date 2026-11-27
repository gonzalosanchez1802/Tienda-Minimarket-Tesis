import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Conteo } from './entities/conteo.entity';
import { AbrirConteoDto, TipoConteo } from './dto/abrir-conteo.dto';
import { RegistrarCantidadesConteoDto } from './dto/registrar-cantidades-conteo.dto';
import { lanzarBadRequestSiErrorReglaMysql } from '../common/utils/mysql-error.util';

export interface ConteoResumen {
  id_conteo: number;
  tipo: TipoConteo;
  estado: 'Abierto' | 'Cerrado';
  fecha_corte: Date;
  fecha_cierre: Date | null;
  items: number;
  contados: number;
  exactos: number;
  ira_porcentaje: number | null;
}

export interface ResultadoCierreConteo {
  id_conteo: number;
  tipo: TipoConteo;
  items_auditados: number;
  items_exactos: number;
  ira_porcentaje: number;
  con_movimiento_posterior: number;
}

@Injectable()
export class ConteosService {
  constructor(
    @InjectRepository(Conteo)
    private readonly conteoRepository: Repository<Conteo>,
    private readonly dataSource: DataSource,
  ) {}

  async abrir(dto: AbrirConteoDto, idUsuario: number): Promise<Conteo> {
    if (dto.tipo === 'Parcial' && !dto.id_categoria) {
      throw new BadRequestException('Un conteo parcial requiere indicar la categoría');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Evita abrir un conteo vacío (0 productos provocaría división por cero al calcular IRA)
      const [{ activos }] = await queryRunner.manager.query(
        dto.tipo === 'Parcial'
          ? `SELECT COUNT(*) AS activos FROM productos WHERE activo = 1 AND id_categoria = ?`
          : `SELECT COUNT(*) AS activos FROM productos WHERE activo = 1`,
        dto.tipo === 'Parcial' ? [dto.id_categoria] : [],
      );
      if (Number(activos) === 0) {
        throw new BadRequestException(
          dto.tipo === 'Parcial'
            ? 'No hay productos activos en la categoría seleccionada para abrir el conteo'
            : 'No hay productos activos para abrir el conteo',
        );
      }

      const resultado: any = await queryRunner.manager.query(
        `CALL sp_abrir_conteo(?, ?, ?, ?)`,
        [dto.tipo, idUsuario, dto.id_categoria ?? null, dto.observacion ?? null],
      );

      const idConteo = Number(
        resultado?.[0]?.[0]?.id_conteo ?? resultado?.[0]?.id_conteo,
      );
      if (!idConteo || isNaN(idConteo)) {
        throw new BadRequestException('No se obtuvo el identificador del conteo abierto');
      }

      await queryRunner.commitTransaction();
      return this.findOne(idConteo);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      lanzarBadRequestSiErrorReglaMysql(error, 'No se pudo abrir el conteo físico');
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(): Promise<ConteoResumen[]> {
    const rows: any[] = await this.dataSource.query(
      `SELECT id_conteo, tipo, estado, fecha_corte, fecha_cierre,
              items, contados, exactos, ira_porcentaje
         FROM v_conteo_resumen
        ORDER BY fecha_corte DESC, id_conteo DESC`,
    );

    return rows.map((r) => ({
      id_conteo: Number(r.id_conteo),
      tipo: r.tipo as TipoConteo,
      estado: r.estado as 'Abierto' | 'Cerrado',
      fecha_corte: r.fecha_corte,
      fecha_cierre: r.fecha_cierre ?? null,
      items: Number(r.items ?? 0),
      contados: Number(r.contados ?? 0),
      exactos: Number(r.exactos ?? 0),
      ira_porcentaje:
        r.ira_porcentaje === null || r.ira_porcentaje === undefined
          ? null
          : Number(r.ira_porcentaje),
    }));
  }

  async findOne(id: number): Promise<Conteo> {
    const conteo = await this.conteoRepository
      .createQueryBuilder('conteo')
      .leftJoin('conteo.usuario', 'usuario')
      .addSelect(['usuario.id_usuario', 'usuario.nombre_completo', 'usuario.usuario'])
      .leftJoinAndSelect('conteo.detalles', 'detalle')
      .leftJoinAndSelect('detalle.producto', 'producto')
      .leftJoinAndSelect('producto.categoria', 'categoria')
      .where('conteo.id_conteo = :id', { id })
      .orderBy('producto.nombre', 'ASC')
      .getOne();

    if (!conteo) {
      throw new NotFoundException(`Conteo con id ${id} no encontrado`);
    }
    return conteo;
  }

  async registrarCantidades(
    idConteo: number,
    dto: RegistrarCantidadesConteoDto,
  ): Promise<Conteo> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const [conteo]: any[] = await queryRunner.manager.query(
        `SELECT id_conteo, estado FROM conteos WHERE id_conteo = ? FOR UPDATE`,
        [idConteo],
      );
      if (!conteo) {
        throw new NotFoundException(`Conteo con id ${idConteo} no encontrado`);
      }
      if (conteo.estado !== 'Abierto') {
        throw new BadRequestException('El conteo ya está cerrado y no admite cambios');
      }

      const detalleRows: any[] = await queryRunner.manager.query(
        `SELECT id_producto FROM detalle_conteos WHERE id_conteo = ?`,
        [idConteo],
      );
      const productosDelConteo = new Set(detalleRows.map((r) => Number(r.id_producto)));

      for (const item of dto.items) {
        if (!productosDelConteo.has(item.id_producto)) {
          throw new BadRequestException(
            `El producto con id ${item.id_producto} no pertenece al conteo #${idConteo}`,
          );
        }

        await queryRunner.manager.query(
          `UPDATE detalle_conteos SET stock_fisico = ? WHERE id_conteo = ? AND id_producto = ?`,
          [item.stock_fisico, idConteo, item.id_producto],
        );
      }

      await queryRunner.commitTransaction();
      return this.findOne(idConteo);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async cerrar(idConteo: number): Promise<ResultadoCierreConteo> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const resultado: any = await queryRunner.manager.query(
        `CALL sp_cerrar_conteo(?)`,
        [idConteo],
      );
      const row = resultado?.[0]?.[0] ?? resultado?.[0];

      await queryRunner.commitTransaction();

      return {
        id_conteo: Number(row?.id_conteo ?? idConteo),
        tipo: (row?.tipo ?? 'Completo') as TipoConteo,
        items_auditados: Number(row?.items_auditados ?? 0),
        items_exactos: Number(row?.items_exactos ?? 0),
        ira_porcentaje: Number(row?.ira_porcentaje ?? 0),
        con_movimiento_posterior: Number(row?.con_movimiento_posterior ?? 0),
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      lanzarBadRequestSiErrorReglaMysql(error, 'No se pudo cerrar el conteo físico');
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
