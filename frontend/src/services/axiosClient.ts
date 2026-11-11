import axios from 'axios';
import { toast } from 'sonner';

// Ajusta esta variable en tu .env de Vite: VITE_API_URL=http://localhost:3000
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const axiosClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Interceptor de REQUEST: adjunta el JWT a cada petición saliente ---
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Evita disparar el toast de "sesión expirada" y el redirect varias veces
// cuando varias peticiones en paralelo (ej. Promise.all del Dashboard)
// fallan con 401 al mismo tiempo.
let manejandoSesionExpirada = false;

// NestJS con ValidationPipe a veces manda `message` como array de strings
// (uno por cada campo inválido); otras veces como un string simple.
function extraerMensaje(data: any): string {
  const mensaje = data?.message;
  if (Array.isArray(mensaje)) return mensaje.join(', ');
  if (typeof mensaje === 'string') return mensaje;
  return 'Ocurrió un error inesperado';
}

// --- Interceptor de RESPONSE: maneja 401 (sesión expirada) y errores genéricos ---
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Sin respuesta del servidor: backend caído, sin internet, CORS, timeout, etc.
    if (!error.response) {
      toast.error('No se pudo conectar con el servidor', {
        description: 'Verifica tu conexión o que el servidor esté encendido',
      });
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    if (status === 401) {
      if (!manejandoSesionExpirada) {
        manejandoSesionExpirada = true;

        localStorage.removeItem('access_token');

        toast.error('Tu sesión ha expirado', {
          description: 'Vuelve a iniciar sesión para continuar',
        });

        // Pequeño delay para que el toast alcance a mostrarse antes del
        // reload que provoca el cambio de ruta.
        setTimeout(() => {
          window.location.href = '/login';
        }, 1200);
      }
      return Promise.reject(error);
    }

    // 400, 403, 404, 409, 500, etc. — toast genérico con el mensaje real del backend
    toast.error(extraerMensaje(data));
    return Promise.reject(error);
  },
);

export default axiosClient;