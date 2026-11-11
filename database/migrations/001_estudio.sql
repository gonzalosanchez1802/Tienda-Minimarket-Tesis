-- =====================================================================
-- 001_estudio.sql  -  Migración para el estudio (MySQL 8.0)
-- Base: tienda_minimarket
--
-- Incluye:
--   M2  Perecibles y lotes (solo productos con es_perecible = 1)
--   M3  Configuración del umbral de alerta (15 días) + vista de estados
--   M4  Mermas / retiros por caducidad
--   M5  Estructura de conteo físico (abrir / cerrar y cálculo del IRA)
--   Base para M6/M7: vistas de inventario valorizado y de pérdidas
--
-- ANTES DE EJECUTAR:
--   1) Haz un respaldo (Workbench: Server > Data Export).
--   2) PRUÉBALO PRIMERO EN UNA COPIA (ver 003_pruebas_humo.sql).
--   3) Ejecuta este script UNA sola vez (MySQL no admite
--      "ADD COLUMN IF NOT EXISTS"). Para deshacer: 001_estudio_rollback.sql
--
-- CONEXIÓN: configura la zona horaria de la conexión en '-05:00'
--   (TypeORM: timezone: '-05:00'). Las fechas de caducidad usan
--   fn_hoy_lima(), que no depende de esa configuración.
-- =====================================================================

SET NAMES utf8mb4;
USE tienda_minimarket;

-- ---------------------------------------------------------------------
-- 0. Función auxiliar: fecha de hoy en Lima (UTC-5, Perú no usa horario de verano)
-- ---------------------------------------------------------------------
DROP FUNCTION IF EXISTS fn_hoy_lima;
DELIMITER $$
CREATE FUNCTION fn_hoy_lima() RETURNS DATE
NO SQL
BEGIN
  RETURN DATE(DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 HOUR));
END$$
DELIMITER ;

-- ---------------------------------------------------------------------
-- 1. Categorías del estudio ('Abarrotes' ya existe)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO categorias (nombre) VALUES
  ('Bebidas'), ('Snacks'), ('Lácteos'), ('Limpieza'),
  ('Embutidos'), ('Panadería y pastelería'), ('Frutas y verduras');

-- ---------------------------------------------------------------------
-- 2. Productos: perecible, costo congelado y stock no negativo
--    costo_estudio: si no es NULL, los reportes de valorización y las
--    mermas usan este costo (mismos costos en pre-test y post-test).
-- ---------------------------------------------------------------------
ALTER TABLE productos
  ADD COLUMN es_perecible  TINYINT(1)    NOT NULL DEFAULT 0 AFTER activo,
  ADD COLUMN costo_estudio DECIMAL(12,2) NULL AFTER precio_compra,
  ADD CONSTRAINT chk_stock_no_negativo CHECK (stock_actual >= 0);

-- ---------------------------------------------------------------------
-- 3. Compras: fecha de caducidad por línea (solo se usa en perecibles)
-- ---------------------------------------------------------------------
ALTER TABLE detalle_compras
  ADD COLUMN fecha_caducidad DATE NULL AFTER precio_unitario;

-- ---------------------------------------------------------------------
-- 4. Configuración (umbral de alerta de caducidad)
-- ---------------------------------------------------------------------
CREATE TABLE configuracion (
  clave          VARCHAR(50)  NOT NULL,
  valor          VARCHAR(100) NOT NULL,
  descripcion    VARCHAR(200) NULL,
  actualizado_en TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (clave)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO configuracion (clave, valor, descripcion) VALUES
  ('umbral_alerta_dias', '15',
   'Días antes de la caducidad en que un lote pasa a estado "Por vencer"');

-- ---------------------------------------------------------------------
-- 5. Lotes (solo perecibles)
-- ---------------------------------------------------------------------
CREATE TABLE lotes (
  id_lote             INT           NOT NULL AUTO_INCREMENT,
  id_producto         INT           NOT NULL,
  id_detalle_compra   INT           NULL,
  fecha_caducidad     DATE          NOT NULL,
  cantidad_inicial    DECIMAL(12,2) NOT NULL,
  cantidad_disponible DECIMAL(12,2) NOT NULL,
  costo_unitario      DECIMAL(12,2) NOT NULL,
  creado_en           TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_lote),
  KEY idx_lotes_producto_cad (id_producto, fecha_caducidad),
  KEY idx_lotes_caducidad (fecha_caducidad),
  CONSTRAINT fk_lotes_producto FOREIGN KEY (id_producto) REFERENCES productos (id_producto),
  CONSTRAINT fk_lotes_detalle_compra FOREIGN KEY (id_detalle_compra)
    REFERENCES detalle_compras (id_detalle_compra) ON DELETE SET NULL,
  CONSTRAINT chk_lotes_cantidades CHECK (cantidad_inicial > 0
    AND cantidad_disponible >= 0 AND cantidad_disponible <= cantidad_inicial)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------------------------------------------
-- 6. Mermas (retiros). El IPP usa solo motivo = 'Caducidad'.
-- ---------------------------------------------------------------------
CREATE TABLE mermas (
  id_merma       INT           NOT NULL AUTO_INCREMENT,
  id_lote        INT           NOT NULL,
  id_producto    INT           NOT NULL,
  cantidad       DECIMAL(12,2) NOT NULL,
  motivo         ENUM('Caducidad','Deterioro','Otro') NOT NULL DEFAULT 'Caducidad',
  costo_unitario DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  perdida        DECIMAL(12,2) GENERATED ALWAYS AS (cantidad * costo_unitario) STORED,
  fecha          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_usuario     INT           NOT NULL,
  observacion    VARCHAR(200)  NULL,
  PRIMARY KEY (id_merma),
  KEY idx_mermas_fecha (fecha),
  KEY idx_mermas_producto (id_producto),
  CONSTRAINT fk_mermas_lote     FOREIGN KEY (id_lote)     REFERENCES lotes (id_lote),
  CONSTRAINT fk_mermas_producto FOREIGN KEY (id_producto) REFERENCES productos (id_producto),
  CONSTRAINT fk_mermas_usuario  FOREIGN KEY (id_usuario)  REFERENCES usuarios (id_usuario),
  CONSTRAINT chk_mermas_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------------------------------------------
-- 7. Kardex: tipos controlados, usuario y lote
-- ---------------------------------------------------------------------
ALTER TABLE movimientos_inventario
  MODIFY tipo ENUM('Entrada','Salida','Merma','Ajuste','Stock inicial') NOT NULL,
  ADD COLUMN id_usuario INT NULL,
  ADD COLUMN id_lote    INT NULL,
  ADD CONSTRAINT fk_mov_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario),
  ADD CONSTRAINT fk_mov_lote    FOREIGN KEY (id_lote)    REFERENCES lotes (id_lote);

-- ---------------------------------------------------------------------
-- 8. Conteo físico (RF05 / IRA)
-- ---------------------------------------------------------------------
CREATE TABLE conteos (
  id_conteo    INT           NOT NULL AUTO_INCREMENT,
  tipo         ENUM('Completo','Parcial') NOT NULL,
  estado       ENUM('Abierto','Cerrado')  NOT NULL DEFAULT 'Abierto',
  fecha_corte  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_cierre TIMESTAMP     NULL DEFAULT NULL,
  id_usuario   INT           NOT NULL,
  observacion  VARCHAR(200)  NULL,
  PRIMARY KEY (id_conteo),
  CONSTRAINT fk_conteos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE detalle_conteos (
  id_detalle_conteo   INT           NOT NULL AUTO_INCREMENT,
  id_conteo           INT           NOT NULL,
  id_producto         INT           NOT NULL,
  stock_logico        DECIMAL(12,2) NOT NULL,
  stock_fisico        DECIMAL(12,2) NULL,
  diferencia          DECIMAL(12,2) GENERATED ALWAYS AS (stock_fisico - stock_logico) STORED,
  exacto              TINYINT(1)    GENERATED ALWAYS AS (
                        CASE WHEN stock_fisico IS NULL THEN NULL
                             WHEN stock_fisico = stock_logico THEN 1
                             ELSE 0 END) STORED,
  movimiento_posterior TINYINT(1)   NOT NULL DEFAULT 0,
  PRIMARY KEY (id_detalle_conteo),
  UNIQUE KEY uq_conteo_producto (id_conteo, id_producto),
  CONSTRAINT fk_dconteo_conteo   FOREIGN KEY (id_conteo)   REFERENCES conteos (id_conteo) ON DELETE CASCADE,
  CONSTRAINT fk_dconteo_producto FOREIGN KEY (id_producto) REFERENCES productos (id_producto),
  CONSTRAINT chk_dconteo_fisico CHECK (stock_fisico IS NULL OR stock_fisico >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================================
-- TRIGGERS
-- =====================================================================

-- ---------------------------------------------------------------------
-- T1. Compra: suma stock, crea lote si el producto es perecible y
--     registra el kardex (con usuario y lote).
-- ---------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_after_insert_detalle_compra;
DELIMITER $$
CREATE TRIGGER trg_after_insert_detalle_compra
AFTER INSERT ON detalle_compras
FOR EACH ROW
BEGIN
  DECLARE v_perecible TINYINT(1) DEFAULT 0;
  DECLARE v_usuario   INT;
  DECLARE v_id_lote   INT DEFAULT NULL;
  DECLARE v_stock     DECIMAL(12,2);

  SELECT es_perecible INTO v_perecible
    FROM productos WHERE id_producto = NEW.id_producto;
  SELECT id_usuario INTO v_usuario
    FROM compras WHERE id_compra = NEW.id_compra;

  IF v_perecible = 1 THEN
    IF NEW.fecha_caducidad IS NULL THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: el producto es perecible; indique la fecha de caducidad del lote.';
    END IF;
    IF NEW.fecha_caducidad < fn_hoy_lima() THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: la fecha de caducidad indicada ya venció.';
    END IF;

    INSERT INTO lotes (id_producto, id_detalle_compra, fecha_caducidad,
                       cantidad_inicial, cantidad_disponible, costo_unitario)
    VALUES (NEW.id_producto, NEW.id_detalle_compra, NEW.fecha_caducidad,
            NEW.cantidad, NEW.cantidad, NEW.precio_unitario);
    SET v_id_lote = LAST_INSERT_ID();
  END IF;

  UPDATE productos SET stock_actual = stock_actual + NEW.cantidad
   WHERE id_producto = NEW.id_producto;
  SELECT stock_actual INTO v_stock FROM productos WHERE id_producto = NEW.id_producto;

  INSERT INTO movimientos_inventario
    (tipo, id_producto, cantidad, stock_resultante, motivo,
     referencia_tipo, referencia_id, id_usuario, id_lote)
  VALUES
    ('Entrada', NEW.id_producto, NEW.cantidad, v_stock,
     CONCAT('Ingreso por compra #', NEW.id_compra),
     'Compra', NEW.id_compra, v_usuario, v_id_lote);
END$$
DELIMITER ;

-- ---------------------------------------------------------------------
-- T2. Venta: mantiene el bloqueo por stock insuficiente.
--     En perecibles descuenta del lote que vence primero y solo de
--     lotes vigentes (no se venden productos vencidos).
-- ---------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_after_insert_detalle_venta;
DELIMITER $$
CREATE TRIGGER trg_after_insert_detalle_venta
AFTER INSERT ON detalle_ventas
FOR EACH ROW
BEGIN
  DECLARE v_stock     DECIMAL(12,2);
  DECLARE v_perecible TINYINT(1) DEFAULT 0;
  DECLARE v_usuario   INT;
  DECLARE v_vigente   DECIMAL(12,2) DEFAULT 0;
  DECLARE v_restante  DECIMAL(12,2);
  DECLARE v_id_lote   INT;
  DECLARE v_disp      DECIMAL(12,2);
  DECLARE v_tomar     DECIMAL(12,2);

  SELECT stock_actual, es_perecible INTO v_stock, v_perecible
    FROM productos WHERE id_producto = NEW.id_producto FOR UPDATE;

  IF v_stock < NEW.cantidad THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Error: Stock insuficiente para realizar esta venta.';
  END IF;

  SELECT id_usuario_cajero INTO v_usuario
    FROM ventas WHERE id_venta = NEW.id_venta;

  IF v_perecible = 0 THEN
    UPDATE productos SET stock_actual = stock_actual - NEW.cantidad
     WHERE id_producto = NEW.id_producto;

    INSERT INTO movimientos_inventario
      (tipo, id_producto, cantidad, stock_resultante, motivo,
       referencia_tipo, referencia_id, id_usuario, id_lote)
    VALUES
      ('Salida', NEW.id_producto, NEW.cantidad, v_stock - NEW.cantidad,
       CONCAT('Salida por venta #', NEW.id_venta),
       'Venta', NEW.id_venta, v_usuario, NULL);
  ELSE
    SELECT COALESCE(SUM(cantidad_disponible), 0) INTO v_vigente
      FROM lotes
     WHERE id_producto = NEW.id_producto
       AND cantidad_disponible > 0
       AND fecha_caducidad >= fn_hoy_lima();

    IF v_vigente < NEW.cantidad THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Stock vigente insuficiente; hay lotes vencidos pendientes de retiro.';
    END IF;

    SET v_restante = NEW.cantidad;
    WHILE v_restante > 0 DO
      SET v_id_lote = NULL;
      SELECT id_lote, cantidad_disponible INTO v_id_lote, v_disp
        FROM lotes
       WHERE id_producto = NEW.id_producto
         AND cantidad_disponible > 0
         AND fecha_caducidad >= fn_hoy_lima()
       ORDER BY fecha_caducidad, id_lote
       LIMIT 1
         FOR UPDATE;

      IF v_id_lote IS NULL THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'Error: inconsistencia de lotes; revise v_inconsistencias_lotes.';
      END IF;

      SET v_tomar = LEAST(v_disp, v_restante);
      UPDATE lotes SET cantidad_disponible = cantidad_disponible - v_tomar
       WHERE id_lote = v_id_lote;

      SET v_stock = v_stock - v_tomar;
      SET v_restante = v_restante - v_tomar;

      INSERT INTO movimientos_inventario
        (tipo, id_producto, cantidad, stock_resultante, motivo,
         referencia_tipo, referencia_id, id_usuario, id_lote)
      VALUES
        ('Salida', NEW.id_producto, v_tomar, v_stock,
         CONCAT('Salida por venta #', NEW.id_venta),
         'Venta', NEW.id_venta, v_usuario, v_id_lote);
    END WHILE;

    UPDATE productos SET stock_actual = stock_actual - NEW.cantidad
     WHERE id_producto = NEW.id_producto;
  END IF;
END$$
DELIMITER ;

-- ---------------------------------------------------------------------
-- T3. Merma: validaciones (antes) y efecto en lote, stock y kardex (después)
--     Reglas: la cantidad no puede superar lo disponible del lote, y un
--     retiro por 'Caducidad' solo procede si el lote ya caducó.
--     El costo se toma de costo_estudio (si existe) o del costo del lote.
-- ---------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_before_insert_merma;
DELIMITER $$
CREATE TRIGGER trg_before_insert_merma
BEFORE INSERT ON mermas
FOR EACH ROW
BEGIN
  DECLARE v_prod          INT DEFAULT NULL;
  DECLARE v_disp          DECIMAL(12,2);
  DECLARE v_cad           DATE;
  DECLARE v_costo_lote    DECIMAL(12,2);
  DECLARE v_costo_estudio DECIMAL(12,2);

  SELECT id_producto, cantidad_disponible, fecha_caducidad, costo_unitario
    INTO v_prod, v_disp, v_cad, v_costo_lote
    FROM lotes WHERE id_lote = NEW.id_lote FOR UPDATE;

  IF v_prod IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: el lote indicado no existe.';
  END IF;
  IF v_prod <> NEW.id_producto THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: el lote no corresponde al producto indicado.';
  END IF;
  IF NEW.cantidad > v_disp THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: la cantidad supera lo disponible en el lote.';
  END IF;
  IF NEW.motivo = 'Caducidad' AND v_cad > fn_hoy_lima() THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: el lote aún no ha caducado.';
  END IF;

  SELECT costo_estudio INTO v_costo_estudio
    FROM productos WHERE id_producto = v_prod;
  SET NEW.costo_unitario = COALESCE(v_costo_estudio, v_costo_lote);
END$$
DELIMITER ;

DROP TRIGGER IF EXISTS trg_after_insert_merma;
DELIMITER $$
CREATE TRIGGER trg_after_insert_merma
AFTER INSERT ON mermas
FOR EACH ROW
BEGIN
  DECLARE v_stock DECIMAL(12,2);

  UPDATE lotes SET cantidad_disponible = cantidad_disponible - NEW.cantidad
   WHERE id_lote = NEW.id_lote;
  UPDATE productos SET stock_actual = stock_actual - NEW.cantidad
   WHERE id_producto = NEW.id_producto;
  SELECT stock_actual INTO v_stock FROM productos WHERE id_producto = NEW.id_producto;

  INSERT INTO movimientos_inventario
    (tipo, id_producto, cantidad, stock_resultante, motivo,
     referencia_tipo, referencia_id, id_usuario, id_lote)
  VALUES
    ('Merma', NEW.id_producto, NEW.cantidad, v_stock,
     CONCAT('Retiro por ', LOWER(NEW.motivo), ' (merma #', NEW.id_merma, ')'),
     'Merma', NEW.id_merma, NEW.id_usuario, NEW.id_lote);
END$$
DELIMITER ;

-- =====================================================================
-- PROCEDIMIENTOS
-- =====================================================================

-- ---------------------------------------------------------------------
-- P1. Carga inicial de stock (deja movimiento 'Stock inicial' y crea el lote
--     si el producto es perecible). Para varios lotes, llamar varias veces.
--     Usar con el stock del CONTEO FÍSICO del cierre del pre-test.
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_stock_inicial;
DELIMITER $$
CREATE PROCEDURE sp_stock_inicial(
  IN p_id_producto     INT,
  IN p_cantidad        DECIMAL(12,2),
  IN p_id_usuario      INT,
  IN p_fecha_caducidad DATE
)
BEGIN
  DECLARE v_perecible TINYINT(1) DEFAULT NULL;
  DECLARE v_costo     DECIMAL(12,2);
  DECLARE v_id_lote   INT DEFAULT NULL;
  DECLARE v_stock     DECIMAL(12,2);

  IF p_cantidad IS NULL OR p_cantidad <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: la cantidad inicial debe ser mayor que cero.';
  END IF;

  SELECT es_perecible, precio_compra INTO v_perecible, v_costo
    FROM productos WHERE id_producto = p_id_producto;
  IF v_perecible IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: el producto no existe.';
  END IF;

  IF v_perecible = 1 THEN
    IF p_fecha_caducidad IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: producto perecible; indique la fecha de caducidad.';
    END IF;
    INSERT INTO lotes (id_producto, id_detalle_compra, fecha_caducidad,
                       cantidad_inicial, cantidad_disponible, costo_unitario)
    VALUES (p_id_producto, NULL, p_fecha_caducidad, p_cantidad, p_cantidad, v_costo);
    SET v_id_lote = LAST_INSERT_ID();
  END IF;

  UPDATE productos SET stock_actual = stock_actual + p_cantidad
   WHERE id_producto = p_id_producto;
  SELECT stock_actual INTO v_stock FROM productos WHERE id_producto = p_id_producto;

  INSERT INTO movimientos_inventario
    (tipo, id_producto, cantidad, stock_resultante, motivo,
     referencia_tipo, referencia_id, id_usuario, id_lote)
  VALUES
    ('Stock inicial', p_id_producto, p_cantidad, v_stock,
     'Carga inicial de stock', 'Carga', NULL, p_id_usuario, v_id_lote);
END$$
DELIMITER ;

-- ---------------------------------------------------------------------
-- P2. Abrir conteo: congela el stock lógico con la hora de corte.
--     'Completo' = todos los productos activos.
--     'Parcial'  = solo los de una categoría (p_id_categoria obligatorio).
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_abrir_conteo;
DELIMITER $$
CREATE PROCEDURE sp_abrir_conteo(
  IN p_tipo         VARCHAR(10),
  IN p_id_usuario   INT,
  IN p_id_categoria INT,
  IN p_observacion  VARCHAR(200)
)
BEGIN
  DECLARE v_abiertos INT DEFAULT 0;
  DECLARE v_id       INT;

  IF p_tipo NOT IN ('Completo','Parcial') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: tipo de conteo inválido (Completo o Parcial).';
  END IF;
  IF p_tipo = 'Parcial' AND p_id_categoria IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: un conteo parcial requiere categoría.';
  END IF;

  SELECT COUNT(*) INTO v_abiertos FROM conteos WHERE estado = 'Abierto';
  IF v_abiertos > 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: ya existe un conteo abierto; ciérrelo primero.';
  END IF;

  INSERT INTO conteos (tipo, id_usuario, observacion)
  VALUES (p_tipo, p_id_usuario, p_observacion);
  SET v_id = LAST_INSERT_ID();

  INSERT INTO detalle_conteos (id_conteo, id_producto, stock_logico)
  SELECT v_id, id_producto, stock_actual
    FROM productos
   WHERE activo = 1
     AND (p_tipo = 'Completo' OR id_categoria = p_id_categoria);

  SELECT v_id AS id_conteo;
END$$
DELIMITER ;

-- ---------------------------------------------------------------------
-- P3. Cerrar conteo: exige todos los ítems contados, marca los que tuvieron
--     movimientos posteriores al corte (candidatos a recontar) y devuelve el IRA.
--     No ajusta stock (el ajuste es un paso aparte, se agrega en el módulo M5).
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_cerrar_conteo;
DELIMITER $$
CREATE PROCEDURE sp_cerrar_conteo(IN p_id_conteo INT)
BEGIN
  DECLARE v_estado     VARCHAR(10) DEFAULT NULL;
  DECLARE v_corte      TIMESTAMP;
  DECLARE v_pendientes INT DEFAULT 0;

  SELECT estado, fecha_corte INTO v_estado, v_corte
    FROM conteos WHERE id_conteo = p_id_conteo FOR UPDATE;

  IF v_estado IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: el conteo no existe.';
  END IF;
  IF v_estado <> 'Abierto' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: el conteo ya está cerrado.';
  END IF;

  SELECT COUNT(*) INTO v_pendientes
    FROM detalle_conteos
   WHERE id_conteo = p_id_conteo AND stock_fisico IS NULL;
  IF v_pendientes > 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: hay ítems sin conteo físico registrado.';
  END IF;

  UPDATE detalle_conteos d
     SET d.movimiento_posterior = EXISTS (
           SELECT 1 FROM movimientos_inventario m
            WHERE m.id_producto = d.id_producto AND m.fecha > v_corte)
   WHERE d.id_conteo = p_id_conteo;

  UPDATE conteos SET estado = 'Cerrado', fecha_cierre = CURRENT_TIMESTAMP
   WHERE id_conteo = p_id_conteo;

  SELECT c.id_conteo, c.tipo,
         COUNT(*)                                  AS items_auditados,
         SUM(d.exacto = 1)                         AS items_exactos,
         ROUND(100 * SUM(d.exacto = 1) / COUNT(*), 2) AS ira_porcentaje,
         SUM(d.movimiento_posterior = 1)           AS con_movimiento_posterior
    FROM conteos c
    JOIN detalle_conteos d ON d.id_conteo = c.id_conteo
   WHERE c.id_conteo = p_id_conteo
   GROUP BY c.id_conteo, c.tipo;
END$$
DELIMITER ;

-- =====================================================================
-- VISTAS
-- =====================================================================

-- Estado de cada lote con stock (Vencido / Por vencer / Vigente)
CREATE OR REPLACE VIEW v_lotes_estado AS
SELECT l.id_lote, l.id_producto, p.nombre AS producto, c.nombre AS categoria,
       l.fecha_caducidad, l.cantidad_disponible, l.costo_unitario,
       DATEDIFF(l.fecha_caducidad, fn_hoy_lima()) AS dias_restantes,
       CASE
         WHEN l.fecha_caducidad < fn_hoy_lima() THEN 'Vencido'
         WHEN DATEDIFF(l.fecha_caducidad, fn_hoy_lima()) <=
              (SELECT CAST(valor AS UNSIGNED) FROM configuracion
                WHERE clave = 'umbral_alerta_dias') THEN 'Por vencer'
         ELSE 'Vigente'
       END AS estado
  FROM lotes l
  JOIN productos p ON p.id_producto = l.id_producto
  LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
 WHERE l.cantidad_disponible > 0;

-- Perecibles cuyo stock no coincide con la suma de sus lotes (control de calidad)
CREATE OR REPLACE VIEW v_inconsistencias_lotes AS
SELECT p.id_producto, p.nombre, p.stock_actual,
       COALESCE(SUM(l.cantidad_disponible), 0) AS suma_lotes
  FROM productos p
  LEFT JOIN lotes l ON l.id_producto = p.id_producto
 WHERE p.es_perecible = 1
 GROUP BY p.id_producto, p.nombre, p.stock_actual
HAVING p.stock_actual <> COALESCE(SUM(l.cantidad_disponible), 0);

-- Detalle de pérdidas por caducidad (numerador del IPP)
CREATE OR REPLACE VIEW v_mermas_caducidad AS
SELECT m.id_merma, m.fecha, p.nombre AS producto, c.nombre AS categoria,
       m.cantidad, m.costo_unitario, m.perdida, m.id_usuario
  FROM mermas m
  JOIN productos p ON p.id_producto = m.id_producto
  LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
 WHERE m.motivo = 'Caducidad';

-- Inventario valorizado (costo_estudio si existe; si no, precio_compra)
CREATE OR REPLACE VIEW v_inventario_valorizado AS
SELECT p.id_producto, p.nombre, c.nombre AS categoria, p.es_perecible,
       p.stock_actual,
       COALESCE(p.costo_estudio, p.precio_compra) AS costo_unitario,
       ROUND(p.stock_actual * COALESCE(p.costo_estudio, p.precio_compra), 2) AS valor
  FROM productos p
  LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
 WHERE p.activo = 1;

-- Resumen de conteos con IRA
CREATE OR REPLACE VIEW v_conteo_resumen AS
SELECT c.id_conteo, c.tipo, c.estado, c.fecha_corte, c.fecha_cierre,
       COUNT(d.id_detalle_conteo)        AS items,
       SUM(d.stock_fisico IS NOT NULL)   AS contados,
       SUM(d.exacto = 1)                 AS exactos,
       ROUND(100 * SUM(d.exacto = 1) /
             NULLIF(SUM(d.stock_fisico IS NOT NULL), 0), 2) AS ira_porcentaje
  FROM conteos c
  LEFT JOIN detalle_conteos d ON d.id_conteo = c.id_conteo
 GROUP BY c.id_conteo, c.tipo, c.estado, c.fecha_corte, c.fecha_cierre;

SELECT 'Migración 001 aplicada' AS resultado;
