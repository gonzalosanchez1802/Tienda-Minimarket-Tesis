import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('proveedores')
export class Proveedor {
  @PrimaryGeneratedColumn({ name: 'id_proveedor' })
  id_proveedor!: number;

  @Column({ name: 'nombre', type: 'varchar', length: 150 })
  nombre!: string;

  @Column({ name: 'ruc_dni', type: 'varchar', length: 20, nullable: true })
  ruc_dni!: string | null;

  @Column({ name: 'telefono', type: 'varchar', length: 30, nullable: true })
  telefono!: string | null;

  @Column({ name: 'direccion', type: 'varchar', length: 200, nullable: true })
  direccion!: string | null;

  @Column({ name: 'activo', type: 'tinyint', default: 1 })
  activo!: boolean;
}