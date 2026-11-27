import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Producto } from '../../productos/entities/producto.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Lote } from '../../lotes/entities/lote.entity';

export type TipoMovimiento = 'Entrada' | 'Salida' | 'Merma' | 'Ajuste' | 'Stock inicial';

const decimalTransformer = {
  to: (v: number) => v,
  from: (v: string | number) => Number(v),
};

@Entity('movimientos_inventario')
export class MovimientoInventario {
  @PrimaryGeneratedColumn({ name: 'id_movimiento' })
  id_movimiento!: number;

  @Column({
    name: 'tipo',
    type: 'enum',
    enum: ['Entrada', 'Salida', 'Merma', 'Ajuste', 'Stock inicial'],
  })
  tipo!: TipoMovimiento;

  @Column({ name: 'id_producto', type: 'int' })
  id_producto!: number;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'id_producto' })
  producto?: Producto;

  @Column({
    name: 'cantidad',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  cantidad!: number;

  @Column({
    name: 'stock_resultante',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  stock_resultante!: number;

  @CreateDateColumn({ name: 'fecha' })
  fecha!: Date;

  @Column({ name: 'motivo', type: 'varchar', length: 200, nullable: true })
  motivo!: string | null;

  @Column({ name: 'referencia_tipo', type: 'varchar', length: 20, nullable: true })
  referencia_tipo!: string | null;

  @Column({ name: 'referencia_id', type: 'int', nullable: true })
  referencia_id!: number | null;

  @Column({ name: 'id_usuario', type: 'int', nullable: true })
  id_usuario!: number | null;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'id_usuario' })
  usuario?: Usuario | null;

  @Column({ name: 'id_lote', type: 'int', nullable: true })
  id_lote!: number | null;

  @ManyToOne(() => Lote)
  @JoinColumn({ name: 'id_lote' })
  lote?: Lote | null;
}
