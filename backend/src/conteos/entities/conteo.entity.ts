import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { DetalleConteo } from './detalle-conteo.entity';

@Entity('conteos')
export class Conteo {
  @PrimaryGeneratedColumn({ name: 'id_conteo' })
  id_conteo!: number;

  @Column({
    name: 'tipo',
    type: 'enum',
    enum: ['Completo', 'Parcial'],
  })
  tipo!: 'Completo' | 'Parcial';

  @Column({
    name: 'estado',
    type: 'enum',
    enum: ['Abierto', 'Cerrado'],
    default: 'Abierto',
  })
  estado!: 'Abierto' | 'Cerrado';

  @CreateDateColumn({ name: 'fecha_corte' })
  fecha_corte!: Date;

  @Column({ name: 'fecha_cierre', type: 'timestamp', nullable: true })
  fecha_cierre!: Date | null;

  @Column({ name: 'id_usuario', type: 'int' })
  id_usuario!: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'id_usuario' })
  usuario?: Usuario;

  @Column({ name: 'observacion', type: 'varchar', length: 200, nullable: true })
  observacion!: string | null;

  @OneToMany(() => DetalleConteo, (detalle) => detalle.conteo)
  detalles!: DetalleConteo[];
}
