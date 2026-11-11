import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ProductosPage } from '../pages/ProductosPage';
import { ProveedoresPage } from '../pages/ProveedoresPage';
import { ComprasPage } from '../pages/ComprasPage';
import { VentasPage } from '../pages/VentasPage';
import { VentasHistorialPage } from '../pages/VentasHistorialPage';
import { UsuariosPage } from '../pages/UsuariosPage';
import { AdminLayout } from '../components/layout/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute rolesPermitidos={['Administrador']}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/productos"
          element={
            <ProtectedRoute rolesPermitidos={['Administrador']}>
              <ProductosPage />
            </ProtectedRoute>
          }
        />
        <Route path="/ventas" element={<VentasPage />} />
        <Route
          path="/compras"
          element={
            <ProtectedRoute rolesPermitidos={['Administrador']}>
              <ComprasPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/proveedores"
          element={
            <ProtectedRoute rolesPermitidos={['Administrador']}>
              <ProveedoresPage />
            </ProtectedRoute>
          }
        />
        <Route path="/historial-ventas" element={<VentasHistorialPage />} />
        <Route
          path="/usuarios"
          element={
            <ProtectedRoute rolesPermitidos={['Administrador']}>
              <UsuariosPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/ventas" replace />} />
      <Route path="*" element={<Navigate to="/ventas" replace />} />
    </Routes>
  );
}