import { axiosClient } from './axiosClient';
import type { Producto, CreateProductoDto, UpdateProductoDto } from '../types/producto.types';

const BASE_PATH = '/api/productos';

export type EstadoProducto = 'activos' | 'desactivados' | 'todos';

interface GetAllParams {
  q?: string;
  estado?: EstadoProducto;
}

export const productoService = {
  async getAll(params?: GetAllParams): Promise<Producto[]> {
    const { data } = await axiosClient.get<Producto[]>(BASE_PATH, { params });
    return data;
  },

  async getById(id: number): Promise<Producto> {
    const { data } = await axiosClient.get<Producto>(`${BASE_PATH}/${id}`);
    return data;
  },

  async getByCodigoBarras(codigo: string): Promise<Producto> {
    const { data } = await axiosClient.get<Producto>(`${BASE_PATH}/codigo-barras/${codigo}`);
    return data;
  },

  async create(dto: CreateProductoDto): Promise<Producto> {
    const { data } = await axiosClient.post<Producto>(BASE_PATH, dto);
    return data;
  },

  async update(id: number, dto: UpdateProductoDto): Promise<Producto> {
    const { data } = await axiosClient.put<Producto>(`${BASE_PATH}/${id}`, dto);
    return data;
  },

  // Baja lógica: activo -> false
  async remove(id: number): Promise<void> {
    await axiosClient.delete(`${BASE_PATH}/${id}`);
  },

  // Reactivación: activo -> true (mismo PUT, distinto payload)
  async reactivar(id: number): Promise<Producto> {
    const { data } = await axiosClient.put<Producto>(`${BASE_PATH}/${id}`, { activo: true });
    return data;
  },
};