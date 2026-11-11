import { axiosClient } from './axiosClient';
import type { CreateCompraDto, Compra } from '../types/compra.types';

const BASE_PATH = '/api/compras';

export const compraService = {
  async create(dto: CreateCompraDto): Promise<Compra> {
    const { data } = await axiosClient.post<Compra>(BASE_PATH, dto);
    return data;
  },

  async getAll(): Promise<Compra[]> {
    const { data } = await axiosClient.get<Compra[]>(BASE_PATH);
    return data;
  },

  async getById(id: number): Promise<Compra> {
    const { data } = await axiosClient.get<Compra>(`${BASE_PATH}/${id}`);
    return data;
  },
};