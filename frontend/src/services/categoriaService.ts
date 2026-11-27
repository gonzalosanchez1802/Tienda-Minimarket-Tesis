import { axiosClient } from './axiosClient';
import type {
  Categoria,
  CreateCategoriaDto,
  UpdateCategoriaDto,
} from '../types/categoria.types';

const BASE_PATH = '/api/categorias';

export const categoriaService = {
  async getAll(): Promise<Categoria[]> {
    const { data } = await axiosClient.get<Categoria[]>(BASE_PATH);
    return data;
  },

  async create(dto: CreateCategoriaDto): Promise<Categoria> {
    const { data } = await axiosClient.post<Categoria>(BASE_PATH, dto);
    return data;
  },

  async update(id: number, dto: UpdateCategoriaDto): Promise<Categoria> {
    const { data } = await axiosClient.put<Categoria>(`${BASE_PATH}/${id}`, dto);
    return data;
  },

  async remove(id: number): Promise<void> {
    await axiosClient.delete(`${BASE_PATH}/${id}`);
  },
};
