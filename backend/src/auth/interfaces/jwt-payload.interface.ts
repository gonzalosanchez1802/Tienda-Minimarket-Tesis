export interface JwtPayload {
  sub: number;
  usuario: string;
  id_rol: number;
  rol: string; // 'Administrador' | 'Cajero'
}