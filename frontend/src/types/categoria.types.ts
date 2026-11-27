export interface Categoria {
  id_categoria: number;
  nombre: string;
}

export interface CreateCategoriaDto {
  nombre: string;
}

export type UpdateCategoriaDto = Partial<CreateCategoriaDto>;
