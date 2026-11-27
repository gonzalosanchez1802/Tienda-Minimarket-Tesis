-- =====================================================================
-- SEED INICIAL DE BASE DE DATOS
-- Sistema Web de Gestión de Inventario - Minimarket Mafer
-- Propósito: Cargar los datos maestros indispensables para que el
-- sistema funcione desde una instalación en limpio.
-- =====================================================================

USE tienda_minimarket;
SET NAMES utf8mb4;

-- 1. ROLES DEL SISTEMA
INSERT INTO roles (id_rol, nombre) VALUES 
(1, 'Administrador'),
(2, 'Cajero')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- 2. CLIENTE PREDETERMINADO (Requerido por la llave foránea de ventas)
INSERT INTO clientes (id_cliente, nombre, documento, tipo_documento, telefono) VALUES
(1, 'Público en General', '00000000', 'DNI', NULL)
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- 3. PROVEEDOR INICIAL DE EJEMPLO (Requerido para registrar compras)
INSERT INTO proveedores (id_proveedor, razon_social, ruc, telefono, direccion, activo) VALUES
(1, 'Distribuidora Central S.A.', '20123456789', '987654321', 'Av. Principal 123', 1)
ON DUPLICATE KEY UPDATE razon_social = VALUES(razon_social);

-- 4. USUARIOS INICIALES DE PRUEBA
-- admin   / admin123   (Rol 1: Administrador)
-- cajero  / cajero123  (Rol 2: Cajero)
-- Hashes generados con bcrypt (saltRounds = 10)
INSERT INTO usuarios (id_usuario, nombre_completo, usuario, password_hash, id_rol, activo) VALUES
(1, 'Administrador del Sistema', 'admin', '$2b$10$OC6888sBD0R09b4wvNQbz.j32wEMvI.F4YSpxy2ZYdI.YGckrHEZK', 1, 1),
(2, 'Cajero de Turno', 'cajero', '$2b$10$Xd7vVtJeuLH/.RK2ZuIFzuYJ0q76PogTxeuG.oeY/0iX2shxLJjl6', 2, 1)
ON DUPLICATE KEY UPDATE 
  nombre_completo = VALUES(nombre_completo),
  password_hash = VALUES(password_hash),
  id_rol = VALUES(id_rol),
  activo = VALUES(activo);

SELECT 'Seed inicial ejecutado con éxito. Roles, cliente, proveedor y usuarios listos.' AS resultado;
