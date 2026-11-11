import { axiosClient } from './axiosClient';
import type { Usuario, CreateUsuarioDto, UpdateUsuarioDto } from '../types/usuario.types';

const BASE_PATH = '/api/usuarios';

export const usuarioService = {
  async getAll(): Promise<Usuario[]> {
    const { data } = await axiosClient.get<Usuario[]>(BASE_PATH);
    return data;
  },

  async getById(id: number): Promise<Usuario> {
    const { data } = await axiosClient.get<Usuario>(`${BASE_PATH}/${id}`);
    return data;
  },

  async create(dto: CreateUsuarioDto): Promise<Usuario> {
    const { data } = await axiosClient.post<Usuario>(BASE_PATH, dto);
    return data;
  },

  async update(id: number, dto: UpdateUsuarioDto): Promise<Usuario> {
    const { data } = await axiosClient.put<Usuario>(`${BASE_PATH}/${id}`, dto);
    return data;
  },

  // Baja lógica: activo -> false
  async remove(id: number): Promise<void> {
    await axiosClient.delete(`${BASE_PATH}/${id}`);
  },

  // Reactivación: activo -> true (mismo PUT, distinto payload)
  async reactivar(id: number): Promise<Usuario> {
    const { data } = await axiosClient.put<Usuario>(`${BASE_PATH}/${id}`, { activo: true });
    return data;
  },
};