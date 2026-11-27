import { axiosClient } from './axiosClient';
import type {
  OperacionDiariaItem,
  ReporteIndicadores,
  ReporteInventarioValorizado,
} from '../types/reportes.types';

const BASE_PATH = '/api/reportes';

export const reportesService = {
  async getInventarioValorizado(): Promise<ReporteInventarioValorizado> {
    const { data } = await axiosClient.get<ReporteInventarioValorizado>(
      `${BASE_PATH}/inventario-valorizado`,
    );
    return data;
  },

  async getIndicadores(params?: {
    desde?: string;
    hasta?: string;
  }): Promise<ReporteIndicadores> {
    const { data } = await axiosClient.get<ReporteIndicadores>(`${BASE_PATH}/indicadores`, {
      params,
    });
    return data;
  },

  async getOperacionesDiarias(params?: {
    desde?: string;
    hasta?: string;
  }): Promise<OperacionDiariaItem[]> {
    const { data } = await axiosClient.get<OperacionDiariaItem[]>(
      `${BASE_PATH}/operaciones-diarias`,
      { params },
    );
    return data;
  },
};
