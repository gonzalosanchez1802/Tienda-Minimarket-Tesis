import { IsIn, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export type MotivoMerma = 'Caducidad' | 'Deterioro' | 'Otro';

export class CreateMermaDto {
  @IsInt()
  id_lote!: number;

  @IsOptional()
  @IsInt()
  id_producto?: number;

  @IsNumber()
  @Min(0.01)
  cantidad!: number;

  @IsOptional()
  @IsIn(['Caducidad', 'Deterioro', 'Otro'])
  motivo?: MotivoMerma;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  observacion?: string;
}
