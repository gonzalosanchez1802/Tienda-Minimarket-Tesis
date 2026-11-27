import { IsInt, Max, Min } from 'class-validator';

export class UpdateUmbralDto {
  @IsInt()
  @Min(1)
  @Max(365)
  umbral_alerta_dias!: number;
}
