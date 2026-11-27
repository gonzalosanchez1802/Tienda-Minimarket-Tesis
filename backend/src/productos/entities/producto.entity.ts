import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Categoria } from '../../categorias/entities/categoria.entity';

@Entity('productos')
export class Producto {
  @PrimaryGeneratedColumn({ name: 'id_producto' })
  id_producto!: number;

  @Column({ name: 'codigo_barras', type: 'varchar', length: 50, unique: true, nullable: true })
  codigo_barras!: string | null;

  @Column({ name: 'nombre', type: 'varchar', length: 150 })
  nombre!: string;

  @Column({ name: 'id_categoria', type: 'int', nullable: true })
  id_categoria!: number | null;

  @ManyToOne(() => Categoria)
  @JoinColumn({ name: 'id_categoria' })
  categoria?: Categoria;

  @Column({
    name: 'stock_actual',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  stock_actual!: number;

  @Column({
    name: 'stock_minimo',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  stock_minimo!: number;

  @Column({
    name: 'precio_compra',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  precio_compra!: number;

  @Column({
    name: 'costo_unitario',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
    transformer: {
      to: (v: number | null | undefined) => v,
      from: (v: string | null) => (v === null || v === undefined ? null : Number(v)),
    },
  })
  costo_unitario!: number | null;

  @Column({
    name: 'costo_estudio',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
    transformer: {
      to: (v: number | null | undefined) => v,
      from: (v: string | null) => (v === null || v === undefined ? null : Number(v)),
    },
  })
  costo_estudio!: number | null;

  @Column({
    name: 'precio_venta',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  precio_venta!: number;

  @Column({ name: 'activo', type: 'tinyint', default: 1 })
  activo!: boolean;

  @Column({
    name: 'es_perecible',
    type: 'tinyint',
    default: 0,
    transformer: {
      to: (v: boolean | undefined) => (v === undefined ? undefined : v ? 1 : 0),
      from: (v: number | boolean) => Boolean(v),
    },
  })
  es_perecible!: boolean;

  @CreateDateColumn({ name: 'creado_en' })
  creado_en!: Date;
}