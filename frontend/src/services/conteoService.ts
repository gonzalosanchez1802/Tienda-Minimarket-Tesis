import { axiosClient } from './axiosClient';
import type {
  AbrirConteoDto,
  Conteo,
  ConteoResumen,
  RegistrarCantidadesConteoDto,
  ResultadoCierreConteo,
} from '../types/conteo.types';

const BASE_PATH = '/api/conteos';

export const conteoService = {
  async getAll(): Promise<ConteoResumen[]> {
    const { data } = await axiosClient.get<ConteoResumen[]>(BASE_PATH);
    return data;
  },

  async getOne(id: number): Promise<Conteo> {
    const { data } = await axiosClient.get<Conteo>(`${BASE_PATH}/${id}`);
    return data;
  },

  async abrir(dto: AbrirConteoDto): Promise<Conteo> {
    const { data } = await axiosClient.post<Conteo>(`${BASE_PATH}/abrir`, dto);
    return data;
  },

  async registrarCantidades(id: number, dto: RegistrarCantidadesConteoDto): Promise<Conteo> {
    const { data } = await axiosClient.put<Conteo>(`${BASE_PATH}/${id}/cantidades`, dto);
    return data;
  },

  async cerrar(id: number): Promise<ResultadoCierreConteo> {
    const { data } = await axiosClient.post<ResultadoCierreConteo>(`${BASE_PATH}/${id}/cerrar`);
    return data;
  },
};
