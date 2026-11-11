import { axiosClient } from './axiosClient';
import type { CreateVentaDto, Venta } from '../types/venta.types';

const BASE_PATH = '/api/ventas';

export const ventaService = {
  async create(dto: CreateVentaDto): Promise<Venta> {
    const { data } = await axiosClient.post<Venta>(BASE_PATH, dto);
    return data;
  },

  // Sin id_usuario_cajero, el backend decide según el rol de quien hace la petición
  async getAll(idUsuarioCajero?: number): Promise<Venta[]> {
    const { data } = await axiosClient.get<Venta[]>(BASE_PATH, {
      params: idUsuarioCajero ? { id_usuario_cajero: idUsuarioCajero } : undefined,
    });
    return data;
  },

  async getById(id: number): Promise<Venta> {
    const { data } = await axiosClient.get<Venta>(`${BASE_PATH}/${id}`);
    return data;
  },
};