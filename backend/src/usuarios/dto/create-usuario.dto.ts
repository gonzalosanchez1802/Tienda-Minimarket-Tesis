import { IsBoolean, IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUsuarioDto {
  @IsString()
  @MaxLength(120)
  nombre_completo!: string;

  @IsString()
  @MaxLength(50)
  usuario!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsInt()
  @IsIn([1, 2]) // 1 = Administrador, 2 = Cajero
  id_rol!: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}