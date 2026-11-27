import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsOptional, ValidateNested } from 'class-validator';
import { CreateDetalleCompraDto } from './create-detalle-compra.dto';

export class CreateCompraDto {
  @IsInt()
  id_proveedor!: number;

  @IsOptional()
  @IsInt()
  id_usuario?: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateDetalleCompraDto)
  detalles!: CreateDetalleCompraDto[];
}