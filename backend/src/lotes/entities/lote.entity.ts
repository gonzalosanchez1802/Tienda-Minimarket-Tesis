import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Producto } from '../../productos/entities/producto.entity';

const decimalTransformer = {
  to: (v: number) => v,
  from: (v: string | number) => Number(v),
};

@Entity('lotes')
export class Lote {
  @PrimaryGeneratedColumn({ name: 'id_lote' })
  id_lote!: number;

  @Column({ name: 'id_producto', type: 'int' })
  id_producto!: number;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'id_producto' })
  producto?: Producto;

  @Column({ name: 'id_detalle_compra', type: 'int', nullable: true })
  id_detalle_compra!: number | null;

  @Column({ name: 'fecha_caducidad', type: 'date' })
  fecha_caducidad!: string;

  @Column({
    name: 'cantidad_inicial',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  cantidad_inicial!: number;

  @Column({
    name: 'cantidad_disponible',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  cantidad_disponible!: number;

  @Column({
    name: 'costo_unitario',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  costo_unitario!: number;

  @CreateDateColumn({ name: 'creado_en' })
  creado_en!: Date;
}
