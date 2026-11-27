import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsNumber, Min, ValidateNested } from 'class-validator';

export class ItemCantidadConteoDto {
  @IsInt()
  id_producto!: number;

  @IsNumber()
  @Min(0)
  stock_fisico!: number;
}

export class RegistrarCantidadesConteoDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemCantidadConteoDto)
  items!: ItemCantidadConteoDto[];
}
