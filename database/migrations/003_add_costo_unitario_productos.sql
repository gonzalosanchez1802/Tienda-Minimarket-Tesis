-- =====================================================================
-- MIGRACIÓN 003: AGREGAR COLUMNA COSTO_UNITARIO A TABLA PRODUCTOS
-- Sistema: Sistema Web de Gestión de Inventario - Minimarket Mafer
-- Propósito: Compatibilidad con la entidad Producto de TypeORM
-- =====================================================================

USE tienda_minimarket;
SET NAMES utf8mb4;

-- 1. Agregar columna costo_unitario a la tabla productos
ALTER TABLE productos 
  ADD COLUMN costo_unitario DECIMAL(12,2) NULL AFTER precio_compra;

-- 2. Rellenar costo_unitario con costo_estudio o precio_compra existente
UPDATE productos 
  SET costo_unitario = COALESCE(costo_estudio, precio_compra);
