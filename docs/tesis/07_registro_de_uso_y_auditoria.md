# 07. Registro de Uso, Auditoría y Soporte del Indicador CRS

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 12 de noviembre de 2026  
**Indicador evaluado:** CRS (Cobertura de Registro en el Sistema — 30 días de uso efectivo)  
**Referencia metodológica:** Anexo 06 de `Proyecto de Tesis - Resultados v2.pdf`  
**Plantilla de cálculo diario:** [plantilla_crs.csv](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/plantilla_crs.csv)  
**Fuente:** Código de `backend/src/reportes/reportes.service.ts`, triggers de base de datos y esquema relacional de MySQL 8.0  

---

## 1. El Indicador CRS en la Tesis y Estructura de la Medición

El indicador **CRS (Cobertura de Registro en el Sistema)** es una métrica de fidelidad de implementación de la Variable Independiente ($X$) exigida por el diseño pre-experimental para constatar que el personal utilizó el software durante el post-test ($O_2$):

$$\text{CRS} = \left( \frac{\text{Operaciones registradas en el sistema}}{\text{Operaciones físicas realizadas}} \right) \times 100$$

### Desglose Metodológico de Términos:
1. **Numerador (del software web):** Corresponde a la suma diaria de transacciones efectivas asentadas en la base de datos (compras, ventas, conteos físicos y mermas). Se extrae directamente mediante la consulta SQL oficial de la sección 3.1.
2. **Denominador (de la bitácora manual):** Corresponde al número de operaciones físicas efectivamente acontecidas en la tienda, anotadas en la **bitácora manual de 30 días (Anexo 06 de la tesis)**. La base de datos no puede determinar por sí sola cuántas transacciones físicas ocurrieron en el minimarket si el personal omitió registrarlas; esa discrepancia es precisamente lo que mide el indicador CRS.
3. **Plantilla de Consolidación Diaria:** Para respaldar el cálculo día a día, se habilitó el archivo estructurado [plantilla_crs.csv](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/plantilla_crs.csv), el cual contiene los campos:
   - `dia`: Número secuencial de jornada (1 a 30).
   - `fecha`: Fecha calendario de la jornada.
   - `operaciones_realizadas`: Conteo manual de la bitácora física en tienda (denominador).
   - `operaciones_registradas`: Conteo reportado por la consulta SQL del sistema web (numerador).
   - `cobertura_diaria_pct`: Porcentaje resultante $(\text{registradas} / \text{realizadas}) \times 100$.
4. **Criterio metodológico de éxito:** $\text{CRS} \ge 90.0\%$ durante las 30 jornadas del post-test.

---

## 2. Mecanismos de Auditoría y Trazabilidad en la Base de Datos

Al auditar el esquema de base de datos (`database/tienda_minimarket.sql` y `database/migrations/001_estudio.sql`), se identifican los siguientes niveles de registro de actividad:

| Tabla | Campos de Auditoría Temporal | Campos de Auditoría de Usuario | ¿Qué registra exactamente? |
| :--- | :--- | :--- | :--- |
| `movimientos_inventario` (Kardex) | `fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | `id_usuario INT (FK → usuarios)` | Libro mayor inmutable. Registra cada alteración física del stock (`Entrada`, `Salida`, `Merma`, `Ajuste`, `Stock inicial`), usuario que ejecutó la acción, cantidad y lote (`id_lote`). |
| `compras` | `fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | `id_usuario INT (FK → usuarios)` | Transacción de abastecimiento, fecha/hora exacta, proveedor y total. |
| `ventas` | `fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | `id_usuario_cajero INT (FK → usuarios)` | Transacción de venta en mostrador, cajero responsable y total facturado. |
| `conteos` | `fecha_corte TIMESTAMP`<br>`fecha_cierre TIMESTAMP` | `id_usuario INT (FK → usuarios)` | Apertura y cierre de auditorías físicas, usuario auditor y estado. |
| `mermas` | `fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | `id_usuario INT (FK → usuarios)` | Registro de baja física, lote retirado, motivo y pérdida económica calculada. |
| `configuracion` | `actualizado_en TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | `NO ENCONTRADO` | Actualización de parámetros globales (umbral de días). |
| `logs_acceso` (Inicios de sesión) | `NO ENCONTRADO` | `NO ENCONTRADO` | **Vacío declarado:** El sistema no almacena un historial persistente de inicios de sesión en base de datos. La actividad real se demuestra mediante los registros transaccionales de negocio. |

---

## 3. Consultas SQL Oficiales para Demostrar el Uso Diario (CRS)

Las siguientes consultas SQL han sido adaptadas directamente a la sintaxis nativa de MySQL 8.0 utilizando variables de sesión (`@fecha_desde` y `@fecha_hasta`) compatibles con la consola y Workbench, y empleando expresiones de tabla común recursivas (`WITH RECURSIVE`) para abarcar cualquier rango de fechas sin limitaciones.

> [!NOTE]
> **Aclaración oficial sobre el cronograma y jornadas de observación:**  
> Según confirmación oficial del equipo (`docs/tesis/_insumos/03_RESPUESTAS_DEL_EQUIPO.md`), las fechas nominales del cronograma se mantienen: cada fase del cronograma abarca 32 días calendario (16 días en la marcha blanca, del 18/09/2026 al 03/10/2026) y el estudio usa **30 jornadas de observación dentro de ese periodo**. Para el post-test, el cronograma abarca 32 días calendario (del 04/10/2026 al 04/11/2026); las 30 jornadas de observación están dentro de ese periodo. La consulta SQL mantiene el rango de ejemplo 2026-10-04 a 2026-11-04 de manera 100% parametrizable; la identificación puntual de cuáles son las 30 jornadas específicas queda registrada como interrogante abierta (`PENDIENTE: Identificación 30 jornadas` en `13_preguntas_para_el_equipo.md`).

### 3.1. Consulta Diaria Consolidada de Actividad Operativa (Numerador del CRS)

Esta consulta extrae el número de transacciones registradas en el sistema por día calendario para alimentar la columna `operaciones_registradas` de la plantilla CRS:

```sql
-- =====================================================================
-- Consulta para auditoría de operaciones registradas (Numerador CRS)
-- Base de datos: tienda_minimarket (MySQL 8.0+)
-- =====================================================================
SET @fecha_desde = '2026-10-04';
SET @fecha_hasta = '2026-11-04';

WITH RECURSIVE calendario AS (
    SELECT @fecha_desde AS fecha
    UNION ALL
    SELECT DATE_ADD(fecha, INTERVAL 1 DAY)
    FROM calendario
    WHERE fecha < @fecha_hasta
)
SELECT 
    cal.fecha,
    COALESCE(c.compras, 0) AS total_compras,
    COALESCE(c.lotes_entrada, 0) AS lotes_entrada,
    COALESCE(v.ventas, 0) AS total_ventas,
    COALESCE(v.lineas_salida, 0) AS lineas_salida,
    COALESCE(ct.conteos, 0) AS verificaciones_conteos,
    COALESCE(m.mermas, 0) AS retiros_mermas,
    (COALESCE(c.compras, 0) + COALESCE(v.ventas, 0) + COALESCE(ct.conteos, 0) + COALESCE(m.mermas, 0)) AS operaciones_registradas_sistema,
    CASE 
        WHEN (COALESCE(c.compras, 0) + COALESCE(v.ventas, 0) + COALESCE(ct.conteos, 0) + COALESCE(m.mermas, 0)) > 0 THEN 'SÍ'
        ELSE 'NO'
    END AS hubo_uso_sistema
FROM calendario cal
LEFT JOIN (
    SELECT DATE(c.fecha) AS fecha, COUNT(DISTINCT c.id_compra) AS compras, COUNT(dc.id_detalle_compra) AS lotes_entrada
    FROM compras c
    JOIN detalle_compras dc ON dc.id_compra = c.id_compra
    GROUP BY DATE(c.fecha)
) c ON c.fecha = cal.fecha
LEFT JOIN (
    SELECT DATE(v.fecha) AS fecha, COUNT(DISTINCT v.id_venta) AS ventas, COUNT(dv.id_detalle_venta) AS lineas_salida
    FROM ventas v
    JOIN detalle_ventas dv ON dv.id_venta = v.id_venta
    GROUP BY DATE(v.fecha)
) v ON v.fecha = cal.fecha
LEFT JOIN (
    SELECT DATE(fecha_corte) AS fecha, COUNT(*) AS conteos
    FROM conteos
    GROUP BY DATE(fecha_corte)
) ct ON ct.fecha = cal.fecha
LEFT JOIN (
    SELECT DATE(fecha) AS fecha, COUNT(*) AS mermas
    FROM mermas
    GROUP BY DATE(fecha)
) m ON m.fecha = cal.fecha
ORDER BY cal.fecha ASC;
```

**Resultado de ejecución en entorno local de desarrollo:**
La consulta fue ejecutada exitosamente en el servidor local MySQL 8.0. Al no haberse iniciado aún la fase empírica del post-test en este rango de fechas de octubre-noviembre de 2026, la consulta retorna las 32 filas de fechas con `operaciones_registradas_sistema = 0` y `hubo_uso_sistema = 'NO'`, validando que la sintaxis es completamente operativa y está lista para recibir las transacciones de tienda.

---

### 3.2. Consulta Resumen del Indicador de Días Efectivos de Uso

Calcula de forma resumida el total de días evaluados y cuántos tuvieron uso registrado:

```sql
SET @fecha_desde = '2026-10-04';
SET @fecha_hasta = '2026-11-04';

SELECT 
    COUNT(DISTINCT DATE(fecha)) AS total_dias_con_movimiento,
    MIN(DATE(fecha)) AS primera_operacion_registrada,
    MAX(DATE(fecha)) AS ultima_operacion_registrada,
    SUM(tipo = 'Entrada') AS total_entradas_kardex,
    SUM(tipo = 'Salida') AS total_salidas_kardex,
    SUM(tipo = 'Merma') AS total_mermas_kardex,
    SUM(tipo = 'Stock inicial') AS total_cargas_iniciales
FROM movimientos_inventario
WHERE DATE(fecha) BETWEEN @fecha_desde AND @fecha_hasta;
```

**Resultado de ejecución en base local:** Retorna 0 días con movimiento en dicho rango, comprobando la ausencia de datos espurios previos a la intervención.

---

## 4. Consulta Alternativa desde el Kardex (Sin Dependencia de Módulos Específicos)

En caso de requerir una auditoría unificada basada exclusivamente en la tabla central de movimientos de mercadería:

```sql
SELECT 
    DATE(fecha) AS jornada,
    COUNT(*) AS total_movimientos_almacen,
    COUNT(DISTINCT id_usuario) AS usuarios_activos_dia,
    SUM(tipo = 'Entrada') AS entradas,
    SUM(tipo = 'Salida') AS salidas,
    SUM(tipo = 'Merma') AS mermas,
    SUM(tipo = 'Ajuste') AS ajustes
FROM movimientos_inventario
WHERE DATE(fecha) BETWEEN :fecha_desde AND :fecha_hasta
GROUP BY DATE(fecha)
ORDER BY jornada ASC;
```

---

## 5. Procedimiento para la Exportación de Evidencias

Para adjuntar la evidencia del uso efectivo en el informe de tesis o ante el comité evaluador:

1. **Desde la Interfaz Gráfica del Sistema:**
   - Navegar a la ruta `/reportes` en el frontend.
   - Establecer el rango de 30 días de la marcha experimental en el selector de fechas.
   - En la sección **"Operaciones Diarias (CRS)"**, hacer clic en el botón **"Exportar a Excel"**. El módulo ejecutará la utilidad `frontend/src/utils/exportarExcel.ts` descargando el archivo `operaciones_diarias_crs.xlsx` con la matriz completa.
2. **Desde la Consola de Comandos (CSV Automatizado):**
   - Ejecutar la consulta contra MySQL redirigiendo la salida a un archivo CSV estructurado:
   ```bash
   mysql -u root -p tienda_minimarket -e "
     SELECT DATE_FORMAT(fecha, '%Y-%m-%d') AS fecha, tipo, COUNT(*) AS cantidad 
     FROM movimientos_inventario 
     GROUP BY DATE_FORMAT(fecha, '%Y-%m-%d'), tipo 
     ORDER BY fecha ASC;" > evidencia_uso_sistema_crs.csv
   ```
