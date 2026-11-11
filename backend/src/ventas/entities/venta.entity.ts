import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { DetalleVenta } from './detalle-venta.entity';

const decimalTransformer = {
  to: (v: number) => v,
  from: (v: string) => Number(v),
};

@Entity('ventas')
export class Venta {
  @PrimaryGeneratedColumn({ name: 'id_venta' })
  id_venta!: number;

  @CreateDateColumn({ name: 'fecha' })
  fecha!: Date;

  @Column({ name: 'id_cliente', type: 'int', default: 1 })
  id_cliente!: number;

  @Column({ name: 'id_usuario_cajero', type: 'int' })
  id_usuario_cajero!: number;

  @Column({ name: 'tipo_comprobante', type: 'varchar', length: 20, default: 'Nota' })
  tipo_comprobante!: string;

  @Column({
    name: 'total',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  total!: number;

  @OneToMany(() => DetalleVenta, (detalle) => detalle.venta)
  detalles!: DetalleVenta[];
}