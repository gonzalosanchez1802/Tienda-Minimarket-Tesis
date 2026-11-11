-- =====================================================================
-- 003_pruebas_humo.sql
-- Ejecutar DESPUÉS de 001_estudio.sql y SOLO en una COPIA de la base
-- (ej.: restaurar el dump en una base "tienda_minimarket_test").
-- Todo corre dentro de una transacción y termina en ROLLBACK:
-- no deja datos. Ejecuta por bloques y compara con lo esperado.
-- =====================================================================
USE tienda_minimarket;   -- cambia a tu base de prueba
SET NAMES utf8mb4;
START TRANSACTION;

-- BLOQUE 1: producto perecible + compra con dos lotes ------------------
INSERT INTO productos (nombre, id_categoria, stock_minimo, precio_compra, precio_venta, es_perecible)
VALUES ('TEST Queso fresco 250 g',
        (SELECT id_categoria FROM categorias WHERE nombre = 'Lácteos'), 2, 7.50, 10.00, 1);
SET @p := LAST_INSERT_ID();

INSERT INTO compras (id_proveedor, id_usuario, total) VALUES (1, 1, 0);
SET @c := LAST_INSERT_ID();

INSERT INTO detalle_compras (id_compra, id_producto, cantidad, precio_unitario, fecha_caducidad)
VALUES (@c, @p, 5,  7.50, DATE_ADD(fn_hoy_lima(), INTERVAL 5 DAY)),
       (@c, @p, 10, 7.50, DATE_ADD(fn_hoy_lima(), INTERVAL 40 DAY));

SELECT id_lote, cantidad_disponible, fecha_caducidad FROM lotes WHERE id_producto = @p ORDER BY fecha_caducidad;
-- ESPERADO: 2 lotes: 5 (vence en 5 días) y 10 (vence en 40 días)
SELECT stock_actual FROM productos WHERE id_producto = @p;
-- ESPERADO: 15
SELECT producto, dias_restantes, estado FROM v_lotes_estado WHERE id_producto = @p ORDER BY dias_restantes;
-- ESPERADO: 'Por vencer' (5 <= 15) y 'Vigente' (40)

-- BLOQUE 2: venta descuenta primero del lote que vence antes (FEFO) -----
INSERT INTO ventas (id_usuario_cajero, total) VALUES (1, 0);
SET @v := LAST_INSERT_ID();
INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario)
VALUES (@v, @p, 7, 10.00);

SELECT id_lote, cantidad_disponible FROM lotes WHERE id_producto = @p ORDER BY fecha_caducidad;
-- ESPERADO: 0 y 8
SELECT tipo, cantidad, stock_resultante, id_lote FROM movimientos_inventario
 WHERE id_producto = @p ORDER BY id_movimiento;
-- ESPERADO: Entrada 5 (15?) ... Entrada 10 ... Salida 5 (lote 1) ... Salida 2 (lote 2); stock final 8
SELECT * FROM v_inconsistencias_lotes;
-- ESPERADO: 0 filas

-- BLOQUE 3: retiro por caducidad -------------------------------------------
SET @l2 := (SELECT id_lote FROM lotes WHERE id_producto = @p ORDER BY fecha_caducidad DESC LIMIT 1);
-- (3a) Debe FALLAR: el lote aún no caducó. Ejecuta esta línea sola:
--   INSERT INTO mermas (id_lote, id_producto, cantidad, motivo, id_usuario) VALUES (@l2, @p, 3, 'Caducidad', 1);
--   ESPERADO: Error: el lote aún no ha caducado.

-- (3b) Simula que el lote ya caducó y retira 3 unidades:
UPDATE lotes SET fecha_caducidad = DATE_SUB(fn_hoy_lima(), INTERVAL 1 DAY) WHERE id_lote = @l2;
INSERT INTO mermas (id_lote, id_producto, cantidad, motivo, id_usuario)
VALUES (@l2, @p, 3, 'Caducidad', 1);

SELECT cantidad, costo_unitario, perdida FROM v_mermas_caducidad WHERE producto LIKE 'TEST Queso%';
-- ESPERADO: 3 | 7.50 | 22.50
SELECT cantidad_disponible FROM lotes WHERE id_lote = @l2;
-- ESPERADO: 5
SELECT stock_actual FROM productos WHERE id_producto = @p;
-- ESPERADO: 5

-- (3c) Debe FALLAR: hay stock (5) pero está vencido. Ejecuta esta línea sola:
--   INSERT INTO ventas (id_usuario_cajero, total) VALUES (1, 0);
--   INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario) VALUES (LAST_INSERT_ID(), @p, 1, 10.00);
--   ESPERADO: Error: Stock vigente insuficiente; hay lotes vencidos pendientes de retiro.

-- BLOQUE 4: compra de perecible SIN fecha debe FALLAR ----------------------
--   INSERT INTO detalle_compras (id_compra, id_producto, cantidad, precio_unitario) VALUES (@c, @p, 1, 7.50);
--   ESPERADO: Error: el producto es perecible; indique la fecha de caducidad del lote.

-- BLOQUE 5: conteo físico e IRA ----------------------------------------------
CALL sp_abrir_conteo('Parcial', 1, (SELECT id_categoria FROM categorias WHERE nombre = 'Lácteos'), 'prueba');
SET @cnt := (SELECT MAX(id_conteo) FROM conteos);
SELECT id_producto, stock_logico, stock_fisico FROM detalle_conteos WHERE id_conteo = @cnt;
-- ESPERADO: el producto de prueba con stock_logico = 5 (y otros lácteos si existieran)
-- (5a) Cerrar sin contar debe FALLAR:  CALL sp_cerrar_conteo(@cnt);
--      ESPERADO: Error: hay ítems sin conteo físico registrado.
UPDATE detalle_conteos SET stock_fisico = stock_logico WHERE id_conteo = @cnt;   -- todo exacto
CALL sp_cerrar_conteo(@cnt);
-- ESPERADO: ira_porcentaje = 100.00
SELECT * FROM v_conteo_resumen WHERE id_conteo = @cnt;

-- BLOQUE 6: carga inicial -------------------------------------------------------
CALL sp_stock_inicial(@p, 4, 1, DATE_ADD(fn_hoy_lima(), INTERVAL 20 DAY));
SELECT stock_actual FROM productos WHERE id_producto = @p;
-- ESPERADO: 9
SELECT * FROM v_inconsistencias_lotes;
-- ESPERADO: 0 filas

ROLLBACK;   -- no deja ningún dato de prueba
