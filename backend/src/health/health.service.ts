import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async checkDatabase() {
    // NOW() y DATABASE() son funciones estándar de MySQL (equivalente a
    // NOW() y current_database() en Postgres)
    const [info] = await this.dataSource.query(
      `SELECT NOW() as hora_actual, DATABASE() as base_datos`,
    );

    const [productos] = await this.dataSource.query(
      `SELECT COUNT(*) as total FROM productos`,
    );

    const [clientes] = await this.dataSource.query(
      `SELECT COUNT(*) as total FROM clientes`,
    );

    return {
      status: 'ok',
      conexion: info,
      productos_en_bd: Number(productos.total),
      clientes_en_bd: Number(clientes.total), // debería ser al menos 1 ("Público en General")
    };
  }
}