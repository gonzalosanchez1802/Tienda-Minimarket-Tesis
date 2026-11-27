import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { CreateDetalleVentaDto } from './create-detalle-venta.dto';

export class CreateVentaDto {
  @IsOptional()
  @IsInt()
  id_cliente?: number; // si se omite, el service usa 1 ("Público en General")

  @IsOptional()
  @IsInt()
  id_usuario_cajero?: number;

  @IsOptional()
  @IsIn(['Boleta', 'Nota'])
  tipo_comprobante?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateDetalleVentaDto)
  detalles!: CreateDetalleVentaDto[];
}