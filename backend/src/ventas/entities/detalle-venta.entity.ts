import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Venta } from './venta.entity';

const decimalTransformer = {
  to: (v: number) => v,
  from: (v: string) => Number(v),
};

@Entity('detalle_ventas')
export class DetalleVenta {
  @PrimaryGeneratedColumn({ name: 'id_detalle_venta' })
  id_detalle_venta!: number;

  @Column({ name: 'id_venta', type: 'int' })
  id_venta!: number;

  @ManyToOne(() => Venta, (venta) => venta.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_venta' })
  venta!: Venta;

  @Column({ name: 'id_producto', type: 'int' })
  id_producto!: number;

  @Column({
    name: 'cantidad',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  cantidad!: number;

  @Column({
    name: 'precio_unitario',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  precio_unitario!: number;

  // Columna GENERATED ALWAYS AS (cantidad * precio_unitario) STORED en MySQL.
  // Solo lectura: nunca se inserta ni actualiza desde la app.
  @Column({
    name: 'subtotal',
    type: 'decimal',
    precision: 12,
    scale: 2,
    insert: false,
    update: false,
    transformer: decimalTransformer,
  })
  subtotal!: number;
}