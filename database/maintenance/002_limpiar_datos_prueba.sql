-- =====================================================================
-- 002_limpiar_datos_prueba.sql   (OPCIONAL - DESTRUCTIVO)
-- Borra TODO el movimiento y los 7 productos de prueba para empezar
-- con la base limpia antes de cargar el catálogo real (200 ítems).
--
-- NO lo ejecutes hasta que:
--   1) hayas aplicado 001_estudio.sql y verificado 003_pruebas_humo.sql, y
--   2) tengas respaldo (Server > Data Export), y
--   3) vayas a cargar el catálogo real a continuación.
--
-- CONSERVA: categorias, clientes, proveedores, roles, usuarios, configuracion.
-- Ojo: el proveedor 'Distribuidora Central S.A.' es ficticio; cámbialo luego.
-- =====================================================================
USE tienda_minimarket;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE detalle_conteos;
TRUNCATE TABLE conteos;
TRUNCATE TABLE mermas;
TRUNCATE TABLE movimientos_inventario;
TRUNCATE TABLE lotes;
TRUNCATE TABLE detalle_ventas;
TRUNCATE TABLE ventas;
TRUNCATE TABLE detalle_compras;
TRUNCATE TABLE compras;
TRUNCATE TABLE productos;
SET FOREIGN_KEY_CHECKS = 1;

SELECT 'Datos de prueba eliminados' AS resultado;
