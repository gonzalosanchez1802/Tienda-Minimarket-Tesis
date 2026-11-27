-- =====================================================================
-- MIGRACIÓN 002: CORRECCIÓN DE CONFLICTO DE COLLATION EN VISTA v_lotes_estado
-- Sistema: Sistema Web de Gestión de Inventario - Minimarket Mafer
-- Requisito asociado: RF06 (Generar alertas de productos próximos a vencer)
-- Caso de prueba asociado: CP-09
-- Fecha de emisión: 21 de noviembre de 2026
-- Idempotencia: Puede ejecutarse múltiples veces sin error (CREATE OR REPLACE VIEW)
-- =====================================================================

USE tienda_minimarket;

CREATE OR REPLACE VIEW v_lotes_estado AS
SELECT 
    l.id_lote,
    l.id_producto,
    p.nombre AS producto,
    c.nombre AS categoria,
    l.fecha_caducidad,
    l.cantidad_disponible,
    l.costo_unitario,
    DATEDIFF(l.fecha_caducidad, fn_hoy_lima()) AS dias_restantes,
    CONVERT(
        CASE
            WHEN l.fecha_caducidad < fn_hoy_lima() THEN 'Vencido'
            WHEN DATEDIFF(l.fecha_caducidad, fn_hoy_lima()) <=
                 (SELECT CAST(valor AS UNSIGNED) FROM configuracion
                   WHERE clave = 'umbral_alerta_dias') THEN 'Por vencer'
            ELSE 'Vigente'
        END
        USING utf8mb4
    ) COLLATE utf8mb4_unicode_ci AS estado
FROM lotes l
JOIN productos p ON p.id_producto = l.id_producto
LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
WHERE l.cantidad_disponible > 0;
