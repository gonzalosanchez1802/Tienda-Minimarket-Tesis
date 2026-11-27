# 06. Trazabilidad de Indicadores de la Investigación

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 21 de noviembre de 2026 (Ronda 4 — Corrección RF06 y Cierre Documental)  
**Variable dependiente:** Gestión de Inventarios  
**Indicadores evaluados:** IRA, TPP e IPP  
**Variables independientes:** CRF, CRS y CPM  
**Fuente:** Código de `backend/src/reportes/`, `database/migrations/001_estudio.sql`, `anexo09_stock_inicial.csv`, `posttest_ira_items.csv`, `posttest_retiros_caducidad.csv` y `Proyecto de Tesis - Resultados v2.pdf`  

---

## 1. Introducción y Marco Operacional

En el diseño pre-experimental de la tesis ($G \rightarrow O_1 \rightarrow X \rightarrow O_2$), el sistema web implementado actúa como la **Variable Independiente ($X$)**. Para validar las hipótesis específicas ($H_{1a}, H_{1b}, H_{1c}$), la base de datos y la lógica del sistema deben ofrecer trazabilidad directa o insumos cuantitativos para medir los tres indicadores de la **Variable Dependiente ($Y$)**:
- **IRA:** Exactitud del Registro de Inventario.
- **TPP:** Tiempo de Procesamiento por Lote.
- **IPP:** Índice de Pérdidas por Productos Vencidos.

Asimismo, se monitorean los indicadores de implementación del estímulo: **CRF** (Cumplimiento de Requisitos Funcionales), **CRS** (Cumplimiento del Registro en el Sistema) y **CPM** (Capacitación y Puesta en Marcha).

---

## 2. Indicador 1: Exactitud del Registro de Inventario (IRA)

### 2.1. Definición y Fórmula Teórica
Mide el porcentaje de ítems del catálogo cuyo inventario registrado coincide con el inventario físico real tras una auditoría completa:
$$\text{IRA} = \left( \frac{\text{Número de ítems con registro exacto}}{\text{Total de ítems auditados}} \right) \times 100$$
- **Tolerancia:** Cero (cualquier diferencia positiva o negativa califica como inexacto).
- **Línea base pre-test ($O_1$):** $79.0\%$ ($158$ exactos de $200$ auditados; $42$ discrepantes con sobrantes).
- **Hipótesis $H_{1a}$:** $\text{IRA}_2 > \text{IRA}_1$ (Prueba de McNemar para muestras pareadas, $n = 200$).

### 2.2. Soporte en el Sistema
1. **¿El sistema guarda stock lógico y físico por ítem y fecha de corte?**  
   **SÍ.** En la tabla `conteos` se registra la sesión (`id_conteo`, `fecha_corte`, `fecha_cierre`, `id_usuario`). En la tabla `detalle_conteos` se congela el `stock_logico` (extraído atómicamente de `productos.stock_actual` a la hora de corte) y se ingresa el `stock_fisico` contado.
2. **¿Calcula o muestra diferencias (sobrante/faltante)?**  
   **SÍ.** Mediante columnas generadas almacenadas en `detalle_conteos`:
   - `diferencia`: `DECIMAL(12,2) GENERATED ALWAYS AS (stock_fisico - stock_logico) STORED`.
   - `exacto`: `TINYINT(1) GENERATED ALWAYS AS (CASE WHEN stock_fisico IS NULL THEN NULL WHEN stock_fisico = stock_logico THEN 1 ELSE 0 END) STORED`.
3. **¿Existe un reporte o consulta que entregue el IRA?**  
   **SÍ (Implementado).** El procedimiento `sp_cerrar_conteo`, la vista `v_conteo_resumen` y el endpoint `GET api/reportes/indicadores` devuelven el IRA calculado.

### 2.3. Consulta SQL Oficial Implementada
```sql
-- Obtenida de la vista v_conteo_resumen (database/migrations/001_estudio.sql:579)
SELECT 
    c.id_conteo,
    c.tipo,
    c.fecha_corte,
    c.fecha_cierre,
    COUNT(d.id_detalle_conteo) AS items_auditados,
    SUM(d.exacto = 1) AS items_exactos,
    ROUND(100.0 * SUM(d.exacto = 1) / COUNT(d.id_detalle_conteo), 2) AS ira_porcentaje
FROM conteos c
JOIN detalle_conteos d ON d.id_conteo = c.id_conteo
WHERE c.id_conteo = :id_conteo AND c.estado = 'Cerrado'
GROUP BY c.id_conteo, c.tipo, c.fecha_corte, c.fecha_cierre;
```

### 2.4. Efecto Metodológico del Ítem 75 (Cheetos queso 30 g) y Análisis de Sensibilidad (200 vs 199)

> [!NOTE]
> **Constancia del Ítem 75 en el Catálogo:**  
> Según lo informado formalmente por el equipo de investigación (`03_RESPUESTAS_DEL_EQUIPO.md`, Respuesta 20), el ítem 75 (*Cheetos queso 30 g*) es un producto **descontinuado** que ya no contaba con existencias a la fecha de puesta en marcha del sistema y que no volverá a comercializarse en tienda. En consecuencia, se cargó en el catálogo con `stock_actual = 0.00` y sin lote asociado.

#### Efecto Metodológico en el Indicador IRA
En una auditoría física, un producto descontinuado con stock cero y sin transacciones arroja invariablemente coincidencia matemática perfecta ($\text{stock\_logico} = 0$, $\text{stock\_fisico} = 0$, $\text{diferencia} = 0$, $\text{exacto} = 1$). Por tanto, computa de manera automática como un registro exacto dentro del numerador del $IRA$.

#### Criterio y Recomendación para la Tesis
1. **Reporte Principal en Tesis (200 productos):** Para mantener la comparación pareada estricta y el balance muestral con la medición del pre-test ($O_1$, $n = 200$), la tesis reportará formalmente el $IRA$ sobre los **200 productos del censo**.
2. **Recomendación de Análisis de Sensibilidad (199 productos):** Se recomienda al equipo de investigación y al asesor metodológico incluir como soporte un **análisis de sensibilidad** excluyendo el ítem 75 ($n = 199$), demostrando que la mejora porcentual del indicador es atribuible al desempeño operativo del sistema web sobre productos activos y no a la presencia de ítems estáticos en cero.

#### Consulta SQL para Comparación Simultánea (200 vs 199 Ítems)
```sql
-- Evaluación simultánea del IRA: censo completo (200) vs análisis de sensibilidad (199)
-- Parámetro: ID de la sesión de conteo físico del post-test
SET @id_conteo_postest = 1;

SELECT 
    c.id_conteo,
    c.fecha_cierre,
    
    -- Evaluación 1: Censo Completo (200 productos, diseño pareado formal de tesis)
    COUNT(d.id_detalle_conteo) AS total_items_censo,
    SUM(d.exacto = 1) AS exactos_censo,
    ROUND(100.0 * SUM(d.exacto = 1) / COUNT(d.id_detalle_conteo), 2) AS ira_censo_200_pct,
    
    -- Evaluación 2: Análisis de Sensibilidad (199 productos, excluyendo ítem 75 descontinuado)
    SUM(CASE WHEN d.id_producto != 75 THEN 1 ELSE 0 END) AS total_items_activos,
    SUM(CASE WHEN d.id_producto != 75 AND d.exacto = 1 THEN 1 ELSE 0 END) AS exactos_activos,
    ROUND(
        100.0 * SUM(CASE WHEN d.id_producto != 75 AND d.exacto = 1 THEN 1 ELSE 0 END) / 
        NULLIF(SUM(CASE WHEN d.id_producto != 75 THEN 1 ELSE 0 END), 0),
        2
    ) AS ira_sensibilidad_199_pct
FROM conteos c
JOIN detalle_conteos d ON d.id_conteo = c.id_conteo
WHERE c.id_conteo = @id_conteo_postest AND c.estado = 'Cerrado'
GROUP BY c.id_conteo, c.fecha_cierre;
```

---

## 3. Indicador 2: Tiempo de Procesamiento por Lote (TPP)

### 3.1. Definición y Metodología de Medición
Mide el tiempo promedio (en segundos) requerido para tramitar y registrar un lote operativo de mercadería durante la jornada:
$$\text{TPP} = T_{\text{entradas}} + T_{\text{verificación}} + T_{\text{salidas}}$$
- **Unidad de análisis:** Segundos por lote por jornada operativa (evaluado sobre jornadas con operaciones dentro del periodo de 30 días).
- **Línea base pre-test ($O_1$):** $2.28\text{ s/lote}$ (media de 15 jornadas con actividad operativa de 30 observadas; entradas $0.84\text{ s}$, verificación $0.88\text{ s}$, salidas $0.62\text{ s}$; DE = 1.38, mediana = 2.34 s, mín = 0.82 s, máx = 5.33 s).
- **Hipótesis $H_{1b}$:** $\text{TPP}_2 < \text{TPP}_1$ (Evaluada con prueba $t$ de Welch o $U$ de Mann-Whitney, según normalidad Shapiro-Wilk).

### 3.2. Naturaleza Externa de la Medición y Desambiguación Metodológica
1. **Medición externa por cronómetro idéntica al pre-test:**  
   El equipo de investigación confirmó formalmente que el TPP en el post-test ($O_2$) se mide mediante el **mismo método externo del pre-test**, utilizando cronómetro físico y registrando los tiempos en la ficha de observación estandarizada (Anexo 07 de `Proyecto de Tesis - Resultados v2.pdf`). El software web no mide ni registra tiempos humanos de manipulación física, ni fue diseñado para tal fin.
2. **Desambiguación del concepto de "lote":**  
   En el marco metodológico de la tesis, un **lote** es una unidad de observación empírica: un grupo homogéneo de productos del mismo tipo que se cronometran en una operación (por ejemplo, un fardo de fideos o una caja de leche). **No debe confundirse con la tabla `lotes` de la base de datos**, la cual representa exclusivamente compras de productos perecibles asociadas a una fecha de caducidad para el control FEFO.
3. **Rol del sistema:**  
   El sistema no actúa como cronómetro, sino que aporta el **respaldo transaccional objetivo de la actividad operativa diaria** (número de ventas, compras y conteos registrados con fecha y hora), verificable mediante el endpoint `GET api/reportes/operaciones-diarias`.

### 3.3. Consulta de Respaldo Operativo Diario en MySQL
```sql
-- Respaldo de actividad transaccional por jornada en el sistema web
-- Parámetros en MySQL 8.0:
SET @fecha_desde = '2026-10-04';
SET @fecha_hasta = '2026-11-04';

SELECT 
    DATE(fecha) AS jornada,
    COUNT(DISTINCT id_compra) AS compras_registradas,
    (SELECT COUNT(*) FROM ventas v WHERE DATE(v.fecha) = DATE(c.fecha)) AS ventas_registradas,
    (SELECT COUNT(*) FROM conteos cnt WHERE DATE(cnt.fecha_corte) = DATE(c.fecha)) AS conteos_registrados
FROM compras c
WHERE DATE(fecha) BETWEEN @fecha_desde AND @fecha_hasta
GROUP BY DATE(fecha)
ORDER BY jornada ASC;
```

---

## 4. Indicador 3: Índice de Pérdidas por Productos Vencidos (IPP)

### 4.1. Definición y Fórmula Teórica
Mide la proporción económica que representan las pérdidas monetarias por caducidad respecto al valor total del inventario:
$$\text{IPP} = \left( \frac{\text{Costo total de pérdidas por vencimiento}}{\text{Costo total del inventario valorizado}} \right) \times 100$$
- **Regla metodológica:** Los costos unitarios son estrictamente los costos de compra reales (`costo_unitario_pen` en `anexo09_stock_inicial.csv` y `costo_estudio` en el sistema) para aislar distorsiones por inflación.
- **Línea base pre-test ($O_1$):** **$1.29\%$** ($S/\ 113.98$ de pérdida por caducidad sobre $S/\ 8,860.73$ de inventario valorizado a costo de compra; $34$ unidades caducadas distribuidas en $19$ productos perecibles).
- **Hipótesis $H_{1c}$:** $\text{IPP}_2 < \text{IPP}_1$ (Prueba de Wilcoxon para ítems con diferencia $\ne 0$ e intervalo bootstrap).

> [!IMPORTANT]
> **Delimitación metodológica de las 34 unidades vencidas del pre-test y stock inicial definitivo:**  
> Según lo formalizado en el Anexo N°09 y las respuestas 17 a 19 del equipo de investigación:
> 1. **Retiro y reposición previa (20/09/2026):** Las 34 unidades vencidas detectadas en el pre-test ($S/\ 113.98$) fueron retiradas físicamente de la tienda y repuestas el **20 de septiembre de 2026**, antes de la instalación del software.
> 2. **Línea base pre-test ($O_1$):** Permanece estrictamente intacta en 2,643 unidades contadas, $S/\ 8,860.73$ de inventario a costo de compra y un $\text{IPP}_1 = 1.29\%$. Las 34 unidades son pérdidas históricas exclusivas del pre-test y **no se computan en el IPP del post-test**.
> 3. **Stock inicial cargado al sistema (03/10/2026):** Se cargó el inventario al momento de instalación del sistema, totalizando **2,638 unidades** valorizadas en **S/ 8,919.84** a costo de compra (y S/ 10,353.70 a precio de venta).

### 4.2. Soporte en el Sistema
1. **¿Se guarda fecha de vencimiento por lote y costo de compra?**  
   **SÍ.** En `lotes.fecha_caducidad` y `detalle_compras.fecha_caducidad`. En `productos` se almacenan `precio_compra` y `costo_estudio` (costo unitario congelado).
2. **¿Hay alertas de vencimiento y registro de bajas por caducidad?**  
   **SÍ.** La vista `v_lotes_estado` clasifica los lotes vigentes, por vencer y vencidos. La tabla `mermas` registra retiros con `motivo = 'Caducidad'` y valoriza automáticamente la pérdida (`perdida = cantidad * costo_unitario`).
3. **¿Hay valorización de inventario?**  
   **SÍ.** La vista `v_inventario_valorizado` calcula el valor total multiplicando `stock_actual` por `COALESCE(costo_estudio, precio_compra)`.
4. **¿Existe reporte o consulta que entregue el IPP?**  
   **SÍ (Implementado).** Implementado en `backend/src/reportes/reportes.service.ts` (`obtenerIndicadores()`), combinando las vistas `v_mermas_caducidad` y `v_inventario_valorizado`.

### 4.3. Consulta SQL Oficial Implementada
```sql
-- Cálculo directo del IPP en MySQL (database/migrations/001_estudio.sql)
SET @fecha_inicio = '2026-10-04';
SET @fecha_fin = '2026-11-04';

SELECT 
    COALESCE(SUM(m.perdida), 0.00) AS costo_perdidas_caducidad,
    (SELECT COALESCE(SUM(valor), 0.00) FROM v_inventario_valorizado) AS inventario_valorizado_total,
    ROUND(
        100.0 * COALESCE(SUM(m.perdida), 0.00) / 
        NULLIF((SELECT COALESCE(SUM(valor), 0.00) FROM v_inventario_valorizado), 0),
        2
    ) AS ipp_porcentaje
FROM v_mermas_caducidad m
WHERE DATE(m.fecha) BETWEEN @fecha_inicio AND @fecha_fin;
```

---

## 5. Medición del Post-test (Borrador, Pendiente de Firmas)

Con base en los datos de cierre proporcionados por el equipo de investigación (`03_RESPUESTAS_DEL_EQUIPO.md`, preguntas 21 a 24) y contenidos en los archivos fuente `docs/tesis/_insumos/datos/posttest_ira_items.csv` y `docs/tesis/_insumos/datos/posttest_retiros_caducidad.csv`, se consolidan las cifras resultantes de la observación final del post-test ($O_2$):

> [!IMPORTANT]
> **Aclaración sobre la Verificabilidad en Entorno Local:**  
> Las cifras presentadas en esta sección corresponden a los borradores de los Anexos N°04 y N°05 del post-test en tienda. **El asistente no puede verificar estas transacciones en la base de datos local de desarrollo**, dado que dicha base contiene únicamente el catálogo inicial de arranque (03/10/2026) y no las ventas diarias procesadas en la computadora física de la tienda durante el mes de observación.

### 5.1. Balance Cuantitativo del Post-test

| Indicador / Métrica | Línea Base Pre-test ($O_1$) | Medición Post-test ($O_2$) | Variación Observada | Fuente Documental |
| :--- | :---: | :---: | :---: | :--- |
| **Exactitud de Inventario (IRA)** | 79.00% (158 de 200 exactos) | **86.50% (173 de 200 exactos)** | +7.50 puntos porcentuales (15 ítems corregidos) | Anexo N°04 post-test (`posttest_ira_items.csv`) |
| **Unidades de inventario al corte** | 2,643 und contadas | **1,826 und registradas vs 1,789 und contadas** | Brecha neta de 37 unidades | Conteo físico 04/11/2026 (08:00–11:30) vs Reporte 11:35 |
| **Retiros por caducidad (unidades)** | 34 unidades | **19 unidades** | Reducción de 15 unidades | Anexo N°05 post-test (`posttest_retiros_caducidad.csv`) |
| **Pérdida monetaria por caducidad** | S/ 113.98 a costo de compra | **S/ 72.14 a costo de compra** | Reducción de S/ 41.84 | 19 retiros de 1 und cada uno (Anexo N°05) |
| **Alertas previas por el sistema** | N/A (no había sistema) | **0 de 19 alertados (0.0%)** | En los 19 casos figura "No" | Columna `sistema_alerto_antes` = 'No' en Anexo N°05 |

*Nota metodológica:* No se calculan en este apartado pruebas de hipótesis ni contrastes inferenciales (McNemar, Wilcoxon, $t$-Student); estos análisis corresponden formalmente a la redacción del capítulo de resultados del informe de tesis.

---

## 6. Matriz de Trazabilidad de Variables de Investigación

| Indicador | Variable | Tablas y Campos Involucrados | Función / Endpoint en Código | Estado de Soporte y Verificación |
| :---: | :---: | :--- | :--- | :---: |
| **IRA** | Dependiente (Y1) | `conteos` (`id_conteo`, `fecha_corte`, `fecha_cierre`)<br>`detalle_conteos` (`stock_logico`, `stock_fisico`, `diferencia`, `exacto`) | `backend/src/conteos/conteos.service.ts`<br>`backend/src/reportes/reportes.service.ts`<br>`sp_cerrar_conteo`<br>`v_conteo_resumen` | **Totalmente Soportado**<br>*(Reporte oficial con 200 ítems; análisis de sensibilidad recomendado con 199 ítems. Post-test borrador: 173/200 = 86.5%)* |
| **TPP** | Dependiente (Y2) | `compras` (`fecha`)<br>`ventas` (`fecha`)<br>`conteos` (`fecha_corte`) | `backend/src/reportes/reportes.service.ts`<br>(`obtenerOperacionesDiarias`) | **Medición Externa (Idéntica al Pre-test)**<br>*(Cronómetro manual y ficha Anexo 07; el sistema respalda el conteo de operaciones diarias)* |
| **IPP** | Dependiente (Y3) | `mermas` (`cantidad`, `costo_unitario`, `perdida`, `motivo = 'Caducidad'`)<br>`productos` (`stock_actual`, `costo_estudio`, `precio_compra`)<br>`lotes` (`fecha_caducidad`) | `backend/src/reportes/reportes.service.ts`<br>`v_mermas_caducidad`<br>`v_inventario_valorizado` | **Totalmente Soportado**<br>*(Stock inicial: 2,638 und, S/ 8,919.84. Post-test borrador: 19 und por S/ 72.14; sin alertas emitidas)* |
| **CRF** | Independiente (X1) | Catálogo de requisitos RF01–RF08 | `docs/tesis/02_requisitos_funcionales.md`<br>`docs/tesis/09_pruebas_y_calidad.md` | **(1) Durante post-test: 87.50% (7/8)** *(RF06 Parcial por collation)*<br>**(2) Post-corrección (21/11/2026): 100.00% (8/8)** *(Migración 002 verificada con CP-09)* |
| **CRS** | Independiente (X2) | `movimientos_inventario` (`fecha`, `tipo`)<br>`compras` (`fecha`)<br>`ventas` (`fecha`)<br>`conteos` (`fecha_corte`) | `backend/src/reportes/reportes.service.ts`<br>(`obtenerOperacionesDiarias`) | **Totalmente Soportado**<br>*(Numerador en sistema; denominador en bitácora manual de 30 jornadas)* |
| **CPM** | Independiente (X3) | Acta de capacitación y verificación de instalación | `docs/tesis/08_despliegue_y_puesta_en_marcha.md`<br>Anexo N°08 | **PENDIENTE (Acta formal)**<br>*Sistema instalado y capacitación realizada el 03/10/2026. La marcha blanca declarada en el cronograma (18/09 al 03/10/2026) no se ejecutó con el sistema instalado; el soporte durante el post-test fue presencial e inmediato.* |
