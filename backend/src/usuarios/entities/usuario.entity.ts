import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Rol } from './rol.entity';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn({ name: 'id_usuario' })
  id_usuario!: number;

  @Column({ name: 'nombre_completo', type: 'varchar', length: 120 })
  nombre_completo!: string;

  @Column({ name: 'usuario', type: 'varchar', length: 50, unique: true })
  usuario!: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  password_hash!: string;

  @Column({ name: 'id_rol', type: 'int' })
  id_rol!: number;

  @ManyToOne(() => Rol)
  @JoinColumn({ name: 'id_rol' })
  rol!: Rol;

  @Column({ name: 'activo', type: 'tinyint', default: 1 })
  activo!: boolean;

  @CreateDateColumn({ name: 'creado_en' })
  creado_en!: Date;
}