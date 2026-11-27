import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('configuracion')
export class Configuracion {
  @PrimaryColumn({ name: 'clave', type: 'varchar', length: 50 })
  clave!: string;

  @Column({ name: 'valor', type: 'varchar', length: 100 })
  valor!: string;

  @Column({ name: 'descripcion', type: 'varchar', length: 200, nullable: true })
  descripcion!: string | null;

  @UpdateDateColumn({ name: 'actualizado_en' })
  actualizado_en!: Date;
}
