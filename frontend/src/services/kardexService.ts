import { axiosClient } from './axiosClient';
import type { FiltroKardexParams, MovimientoInventario } from '../types/kardex.types';

const BASE_PATH = '/api/kardex';

export const kardexService = {
  async getAll(params?: FiltroKardexParams): Promise<MovimientoInventario[]> {
    const { data } = await axiosClient.get<MovimientoInventario[]>(BASE_PATH, { params });
    return data;
  },
};
