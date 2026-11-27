import { IsIn, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export type TipoConteo = 'Completo' | 'Parcial';

export class AbrirConteoDto {
  @IsIn(['Completo', 'Parcial'], {
    message: 'tipo debe ser Completo o Parcial',
  })
  tipo!: TipoConteo;

  @IsOptional()
  @IsInt()
  id_categoria?: number;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  observacion?: string;
}
