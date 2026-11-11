export interface Rol {
  id_rol: number;
  nombre: 'Administrador' | 'Cajero';
}

export interface Usuario {
  id_usuario: number;
  nombre_completo: string;
  usuario: string;
  id_rol: number;
  rol: Rol;
  activo: boolean;
  creado_en: string;
}

export interface CreateUsuarioDto {
  nombre_completo: string;
  usuario: string;
  password: string;
  id_rol: number;
  activo?: boolean;
}

export type UpdateUsuarioDto = Partial<CreateUsuarioDto>;