import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  rolesPermitidos?: Array<'Administrador' | 'Cajero'>;
}

export function ProtectedRoute({ children, rolesPermitidos }: ProtectedRouteProps) {
  const { user, cargandoSesion } = useAuth();

  if (cargandoSesion) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-slate-400">
        Cargando...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(user.rol)) {
    return <Navigate to="/ventas" replace />;
  }

  return <>{children}</>;
}