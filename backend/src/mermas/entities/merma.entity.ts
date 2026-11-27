import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Lote } from '../../lotes/entities/lote.entity';
import { Producto } from '../../productos/entities/producto.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

const decimalTransformer = {
  to: (v: number) => v,
  from: (v: string | number) => Number(v),
};

@Entity('mermas')
export class Merma {
  @PrimaryGeneratedColumn({ name: 'id_merma' })
  id_merma!: number;

  @Column({ name: 'id_lote', type: 'int' })
  id_lote!: number;

  @ManyToOne(() => Lote)
  @JoinColumn({ name: 'id_lote' })
  lote?: Lote;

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
    name: 'motivo',
    type: 'enum',
    enum: ['Caducidad', 'Deterioro', 'Otro'],
    default: 'Caducidad',
  })
  motivo!: 'Caducidad' | 'Deterioro' | 'Otro';

  // Calculado en MySQL por trg_before_insert_merma: COALESCE(costo_estudio, costo_lote)
  @Column({
    name: 'costo_unitario',
    type: 'decimal',
    precision: 12,
    scale: 2,
    insert: false,
    update: false,
    transformer: decimalTransformer,
  })
  costo_unitario!: number;

  // Columna GENERATED ALWAYS AS (cantidad * costo_unitario) STORED
  @Column({
    name: 'perdida',
    type: 'decimal',
    precision: 12,
    scale: 2,
    insert: false,
    update: false,
    transformer: decimalTransformer,
  })
  perdida!: number;

  @CreateDateColumn({ name: 'fecha' })
  fecha!: Date;

  @Column({ name: 'id_usuario', type: 'int' })
  id_usuario!: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'id_usuario' })
  usuario?: Usuario;

  @Column({ name: 'observacion', type: 'varchar', length: 200, nullable: true })
  observacion!: string | null;
}
