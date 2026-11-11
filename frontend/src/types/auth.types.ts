export interface LoginDto {
  usuario: string;
  password: string;
}

export interface UsuarioAutenticado {
  id_usuario: number;
  nombre_completo: string;
  usuario: string;
  rol: 'Administrador' | 'Cajero';
}

export interface LoginResponse {
  access_token: string;
  usuario: UsuarioAutenticado;
}