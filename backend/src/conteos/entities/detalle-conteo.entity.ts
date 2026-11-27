import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Conteo } from './conteo.entity';
import { Producto } from '../../productos/entities/producto.entity';

const nullableDecimalTransformer = {
  to: (v: number | null | undefined) => v,
  from: (v: string | number | null | undefined) =>
    v === null || v === undefined ? null : Number(v),
};

const decimalTransformer = {
  to: (v: number) => v,
  from: (v: string | number) => Number(v),
};

@Entity('detalle_conteos')
export class DetalleConteo {
  @PrimaryGeneratedColumn({ name: 'id_detalle_conteo' })
  id_detalle_conteo!: number;

  @Column({ name: 'id_conteo', type: 'int' })
  id_conteo!: number;

  @ManyToOne(() => Conteo, (conteo) => conteo.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_conteo' })
  conteo!: Conteo;

  @Column({ name: 'id_producto', type: 'int' })
  id_producto!: number;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'id_producto' })
  producto?: Producto;

  @Column({
    name: 'stock_logico',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  stock_logico!: number;

  @Column({
    name: 'stock_fisico',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
    transformer: nullableDecimalTransformer,
  })
  stock_fisico!: number | null;

  // Columna GENERATED ALWAYS AS (stock_fisico - stock_logico) STORED
  @Column({
    name: 'diferencia',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
    insert: false,
    update: false,
    transformer: nullableDecimalTransformer,
  })
  diferencia!: number | null;

  // Columna GENERATED ALWAYS (1 si stock_fisico = stock_logico, 0 si difiere, NULL si pendiente)
  @Column({
    name: 'exacto',
    type: 'tinyint',
    nullable: true,
    insert: false,
    update: false,
    transformer: {
      to: (v: boolean | null | undefined) => v,
      from: (v: number | boolean | null | undefined) =>
        v === null || v === undefined ? null : Boolean(v),
    },
  })
  exacto!: boolean | null;

  @Column({
    name: 'movimiento_posterior',
    type: 'tinyint',
    default: 0,
    transformer: {
      to: (v: boolean | undefined) => (v === undefined ? undefined : v ? 1 : 0),
      from: (v: number | boolean) => Boolean(v),
    },
  })
  movimiento_posterior!: boolean;
}
