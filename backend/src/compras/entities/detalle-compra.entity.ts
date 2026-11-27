import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Compra } from './compra.entity';

const decimalTransformer = {
  to: (v: number) => v,
  from: (v: string) => Number(v),
};

@Entity('detalle_compras')
export class DetalleCompra {
  @PrimaryGeneratedColumn({ name: 'id_detalle_compra' })
  id_detalle_compra!: number;

  @Column({ name: 'id_compra', type: 'int' })
  id_compra!: number;

  @ManyToOne(() => Compra, (compra) => compra.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_compra' })
  compra!: Compra;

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

  @Column({ name: 'fecha_caducidad', type: 'date', nullable: true })
  fecha_caducidad!: string | null;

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