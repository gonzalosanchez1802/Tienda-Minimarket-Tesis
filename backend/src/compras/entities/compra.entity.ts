import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { DetalleCompra } from './detalle-compra.entity';

const decimalTransformer = {
  to: (v: number) => v,
  from: (v: string) => Number(v),
};

@Entity('compras')
export class Compra {
  @PrimaryGeneratedColumn({ name: 'id_compra' })
  id_compra!: number;

  @CreateDateColumn({ name: 'fecha' })
  fecha!: Date;

  @Column({ name: 'id_proveedor', type: 'int' })
  id_proveedor!: number;

  @Column({ name: 'id_usuario', type: 'int' })
  id_usuario!: number;

  @Column({
    name: 'total',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  total!: number;

  @OneToMany(() => DetalleCompra, (detalle) => detalle.compra)
  detalles!: DetalleCompra[];
}