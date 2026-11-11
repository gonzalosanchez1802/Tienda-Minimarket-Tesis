import { createContext, useEffect, useState, type ReactNode } from 'react';
import { authService } from '../services/authService';
import type { LoginDto, UsuarioAutenticado } from '../types/auth.types';

interface AuthContextValue {
  user: UsuarioAutenticado | null;
  cargandoSesion: boolean;
  login: (dto: LoginDto) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = 'access_token';
const USER_KEY = 'usuario';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UsuarioAutenticado | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  // Restaura la sesión al recargar la página (el token ya vive en localStorage)
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const usuarioGuardado = localStorage.getItem(USER_KEY);
    if (token && usuarioGuardado) {
      try {
        setUser(JSON.parse(usuarioGuardado));
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    }
    setCargandoSesion(false);
  }, []);

  const login = async (dto: LoginDto) => {
    const { access_token, usuario } = await authService.login(dto);
    localStorage.setItem(TOKEN_KEY, access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(usuario));
    setUser(usuario);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, cargandoSesion, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}