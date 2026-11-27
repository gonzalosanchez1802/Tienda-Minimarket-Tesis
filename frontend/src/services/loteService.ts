import { axiosClient } from './axiosClient';
import type {
  EstadoLote,
  LoteEstadoItem,
  ResumenAlertas,
  UmbralAlerta,
} from '../types/lote.types';

const BASE_PATH = '/api/lotes';

export const loteService = {
  async getAlertas(estado?: EstadoLote): Promise<LoteEstadoItem[]> {
    const { data } = await axiosClient.get<LoteEstadoItem[]>(`${BASE_PATH}/alertas`, {
      params: estado ? { estado } : undefined,
    });
    return data;
  },

  async getResumenAlertas(): Promise<ResumenAlertas> {
    const { data } = await axiosClient.get<ResumenAlertas>(`${BASE_PATH}/alertas/resumen`);
    return data;
  },

  async getUmbral(): Promise<UmbralAlerta> {
    const { data } = await axiosClient.get<UmbralAlerta>(`${BASE_PATH}/umbral`);
    return data;
  },

  async updateUmbral(umbral_alerta_dias: number): Promise<UmbralAlerta> {
    const { data } = await axiosClient.put<UmbralAlerta>(`${BASE_PATH}/umbral`, {
      umbral_alerta_dias,
    });
    return data;
  },
};
