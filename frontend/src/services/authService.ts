import { axiosClient } from './axiosClient';
import type { LoginDto, LoginResponse } from '../types/auth.types';

export const authService = {
  async login(dto: LoginDto): Promise<LoginResponse> {
    const { data } = await axiosClient.post<LoginResponse>('/api/auth/login', dto);
    return data;
  },
};