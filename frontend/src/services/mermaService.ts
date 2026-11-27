import { axiosClient } from './axiosClient';
import type { CreateMermaDto, Merma, MotivoMerma } from '../types/merma.types';

const BASE_PATH = '/api/mermas';

export const mermaService = {
  async getAll(params?: { motivo?: MotivoMerma; id_producto?: number }): Promise<Merma[]> {
    const { data } = await axiosClient.get<Merma[]>(BASE_PATH, { params });
    return data;
  },

  async create(dto: CreateMermaDto): Promise<Merma> {
    const { data } = await axiosClient.post<Merma>(BASE_PATH, dto);
    return data;
  },
};
