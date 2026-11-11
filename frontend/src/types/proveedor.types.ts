export interface Proveedor {
  id_proveedor: number;
  nombre: string;
  ruc_dni: string | null;
  telefono: string | null;
  direccion: string | null;
  activo: boolean;
}

export interface CreateProveedorDto {
  nombre: string;
  ruc_dni?: string;
  telefono?: string;
  direccion?: string;
  activo?: boolean;
}

export type UpdateProveedorDto = Partial<CreateProveedorDto>;