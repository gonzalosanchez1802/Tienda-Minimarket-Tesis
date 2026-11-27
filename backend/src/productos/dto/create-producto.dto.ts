import {
  IsString,
  IsOptional,
  IsNumber,
  IsInt,
  IsBoolean,
  Min,
  MaxLength,
} from 'class-validator';

export class CreateProductoDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  codigo_barras?: string;

  @IsString()
  @MaxLength(150)
  nombre!: string;

  @IsOptional()
  @IsInt()
  id_categoria?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock_actual?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock_minimo?: number;

  @IsNumber()
  @Min(0)
  precio_compra!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  costo_estudio?: number | null;

  @IsNumber()
  @Min(0)
  precio_venta!: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsBoolean()
  es_perecible?: boolean;
}