import { axiosClient } from './axiosClient';
import type { Proveedor, CreateProveedorDto, UpdateProveedorDto } from '../types/proveedor.types';

const BASE_PATH = '/api/proveedores';

export type EstadoProveedor = 'activos' | 'desactivados' | 'todos';

interface GetAllParams {
  q?: string;
  estado?: EstadoProveedor;
}

export const proveedorService = {
  async getAll(params?: GetAllParams): Promise<Proveedor[]> {
    const { data } = await axiosClient.get<Proveedor[]>(BASE_PATH, { params });
    return data;
  },

  async getById(id: number): Promise<Proveedor> {
    const { data } = await axiosClient.get<Proveedor>(`${BASE_PATH}/${id}`);
    return data;
  },

  async create(dto: CreateProveedorDto): Promise<Proveedor> {
    const { data } = await axiosClient.post<Proveedor>(BASE_PATH, dto);
    return data;
  },

  async update(id: number, dto: UpdateProveedorDto): Promise<Proveedor> {
    const { data } = await axiosClient.put<Proveedor>(`${BASE_PATH}/${id}`, dto);
    return data;
  },

  // Baja lógica: activo -> false
  async remove(id: number): Promise<void> {
    await axiosClient.delete(`${BASE_PATH}/${id}`);
  },

  // Reactivación: activo -> true (mismo PUT, distinto payload)
  async reactivar(id: number): Promise<Proveedor> {
    const { data } = await axiosClient.put<Proveedor>(`${BASE_PATH}/${id}`, { activo: true });
    return data;
  },
};