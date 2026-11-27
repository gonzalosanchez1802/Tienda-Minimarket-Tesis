import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateDetalleCompraDto {
  @IsInt()
  id_producto!: number;

  @IsNumber()
  @Min(0.01)
  cantidad!: number;

  @IsNumber()
  @Min(0)
  precio_unitario!: number;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value))
  @IsDateString({}, { message: 'fecha_caducidad debe ser una fecha válida (YYYY-MM-DD)' })
  fecha_caducidad?: string | null;
}