-- =====================================================================
-- 001_estudio_rollback.sql
-- Deshace 001_estudio.sql y restaura los dos triggers originales.
-- ADVERTENCIA: elimina las tablas lotes, mermas, conteos, detalle_conteos
-- y configuracion con todos sus datos. Haz respaldo antes.
-- =====================================================================

SET NAMES utf8mb4;
USE tienda_minimarket;

-- Vistas, procedimientos y función
DROP VIEW IF EXISTS v_conteo_resumen;
DROP VIEW IF EXISTS v_inventario_valorizado;
DROP VIEW IF EXISTS v_mermas_caducidad;
DROP VIEW IF EXISTS v_inconsistencias_lotes;
DROP VIEW IF EXISTS v_lotes_estado;
DROP PROCEDURE IF EXISTS sp_cerrar_conteo;
DROP PROCEDURE IF EXISTS sp_abrir_conteo;
DROP PROCEDURE IF EXISTS sp_stock_inicial;

-- Triggers nuevos
DROP TRIGGER IF EXISTS trg_after_insert_merma;
DROP TRIGGER IF EXISTS trg_before_insert_merma;

-- Triggers originales (tal como estaban en el dump del 2026-11-05)
DROP TRIGGER IF EXISTS trg_after_insert_detalle_compra;
DELIMITER $$
CREATE TRIGGER trg_after_insert_detalle_compra
AFTER INSERT ON detalle_compras
FOR EACH ROW
BEGIN
    UPDATE productos SET stock_actual = stock_actual + NEW.cantidad WHERE id_producto = NEW.id_producto;
    INSERT INTO movimientos_inventario (tipo, id_producto, cantidad, stock_resultante, motivo, referencia_tipo, referencia_id)
    VALUES ('Entrada', NEW.id_producto, NEW.cantidad, (SELECT stock_actual FROM productos WHERE id_producto = NEW.id_producto), CONCAT('Ingreso por compra #', NEW.id_compra), 'Compra', NEW.id_compra);
END$$
DELIMITER ;

DROP TRIGGER IF EXISTS trg_after_insert_detalle_venta;
DELIMITER $$
CREATE TRIGGER trg_after_insert_detalle_venta
AFTER INSERT ON detalle_ventas
FOR EACH ROW
BEGIN
    DECLARE v_stock_actual DECIMAL(12,2);

    -- Obtener el stock actual
    SELECT stock_actual INTO v_stock_actual FROM productos WHERE id_producto = NEW.id_producto;

    -- Validar si hay stock suficiente
    IF v_stock_actual < NEW.cantidad THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Stock insuficiente para realizar esta venta.';
    ELSE
        -- Actualizar stock
        UPDATE productos SET stock_actual = stock_actual - NEW.cantidad WHERE id_producto = NEW.id_producto;

        -- Registrar en movimientos
        INSERT INTO movimientos_inventario (tipo, id_producto, cantidad, stock_resultante, motivo, referencia_tipo, referencia_id)
        VALUES ('Salida', NEW.id_producto, NEW.cantidad, (v_stock_actual - NEW.cantidad), CONCAT('Salida por venta #', NEW.id_venta), 'Venta', NEW.id_venta);
    END IF;
END$$
DELIMITER ;

-- Kardex: quitar usuario/lote y volver a tipo libre
ALTER TABLE movimientos_inventario
  DROP FOREIGN KEY fk_mov_lote,
  DROP FOREIGN KEY fk_mov_usuario;
ALTER TABLE movimientos_inventario
  DROP COLUMN id_lote,
  DROP COLUMN id_usuario,
  MODIFY tipo VARCHAR(20) NOT NULL;

-- Tablas nuevas (de las hijas hacia las padres)
DROP TABLE IF EXISTS detalle_conteos;
DROP TABLE IF EXISTS conteos;
DROP TABLE IF EXISTS mermas;
DROP TABLE IF EXISTS lotes;
DROP TABLE IF EXISTS configuracion;

-- Columnas agregadas
ALTER TABLE detalle_compras DROP COLUMN fecha_caducidad;
ALTER TABLE productos
  DROP CHECK chk_stock_no_negativo,
  DROP COLUMN costo_estudio,
  DROP COLUMN es_perecible;

-- Función auxiliar
DROP FUNCTION IF EXISTS fn_hoy_lima;

-- Nota: las categorías agregadas (Bebidas, Snacks, etc.) se dejan; son inofensivas.
SELECT 'Rollback 001 aplicado' AS resultado;
