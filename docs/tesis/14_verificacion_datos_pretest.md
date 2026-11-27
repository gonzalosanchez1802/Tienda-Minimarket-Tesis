# 14. Verificación de Datos del Pre-Test en el Sistema

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de verificación:** 13 de noviembre de 2026 (Ronda 3 — Cierre definitivo con Anexo N°09)  
**Entorno auditado:** Base de datos local MySQL 8.0 (`tienda_minimarket`), motor InnoDB en `localhost:3306`  
**Referencia documental:** `Proyecto de Tesis - Resultados v2.pdf` (Anexos 04, 05, 06 y 09), `docs/tesis/_insumos/01_CONTEXTO_TESIS.md`, `02_VERIFICACION_DATOS_PRETEST.md`, `03_RESPUESTAS_DEL_EQUIPO.md` (Respuestas 17 a 20)  
**Archivos de datos fuente:** `docs/tesis/_insumos/datos/anexo09_stock_inicial.csv`, `pretest_ira.csv`, `pretest_ipp.csv`, `pretest_tpp.csv`  
**Propuesta técnica asociada:** [`004_cargar_catalogo_200_v2.sql`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql), [`categorias_propuestas.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/categorias_propuestas.csv), [`clasificacion_perecibles.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/clasificacion_perecibles.csv)  

---

## 1. Dictamen de la Verificación

### Estado Asignado: **B. Parcial (Definitivo según Anexo N°09, con limitaciones metodológicas documentadas)**

**Justificación Técnica y Metodológica:**  
En la base de datos local de desarrollo (`tienda_minimarket` en MySQL 8.0), se ejecutó la versión definitiva del script [`004_cargar_catalogo_200_v2.sql`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql) autorizada con `@CONFIRMAR_LIMPIEZA = 1`. Los 200 productos del censo coinciden plenamente en denominación, códigos internos (1 a 200), categorías aprobadas por el equipo y costos de compra unitarios reales. 

Se incorporaron formalmente los datos provistos en la versión vigente del **Anexo N°09** (`anexo09_stock_inicial.csv`), fijando las existencias de arranque en **2,638.00 unidades** valorizadas en **S/ 8,919.84** a costo de compra (y **S/ 10,353.70** a precio de venta), con **32 lotes iniciales** (305.00 unidades, S/ 1,137.38 a costo) y fecha oficial de instalación y registro al **03/10/2026**.

El equipo de investigación corrigió en la versión formalizada del anexo los errores de tipeo que presentaban preliminarmente los ítems 37, 99, 163 y 175. Se comprobó que en la totalidad de los 19 productos perecibles el stock cargado no supera la cota física máxima posible $(\text{Stock Pre-Test} - \text{Vencidas Retiradas} + \text{Repuestas})$, satisfaciendo plenamente la coherencia física.

El dictamen se fija formalmente como **B. Parcial** (y no Completo) debido a las siguientes dos condiciones y limitaciones metodológicas:

1. **Limitación metodológica del saldo de 181 productos:** El stock inicial de los 180 productos estables y del ítem 75 proviene directamente del conteo pre-test (17/08 al 17/09/2026) y no de un inventario físico al 03/10/2026. Las ventas ocurridas en los 16 días intermedios no están computadas en el sistema, lo cual constituye una limitación del estudio para la evaluación del indicador $IRA$ en el post-test.
2. **Destino de existencias del ítem 75 (Cheetos queso 30 g):** El producto fue descontinuado y cargado con stock 0.00; sin embargo, el destino final de las 6 unidades registradas en el pre-test no ha sido documentado formalmente por la administración de la tienda (`PENDIENTE`).

---

## 2. Tabla Resumen de Controles de Integridad y Resultados

A continuación se detalla la verificación cruzada entre la línea base histórica del pre-test ($O_1$), el stock definitivo del Anexo N°09 y el estado real comprobado en la base de datos local tras la ejecución del script:

| Control / Parámetro | Valor Pre-Test ($O_1$, Histórico) | Referencia Anexo N°09 (Definitivo) | Encontrado en Base de Datos Local (Ronda 3) | Estado de Coincidencia |
| :--- | :---: | :---: | :---: | :--- |
| **Total de productos en catálogo** | 200 ítems | 200 filas en `anexo09_stock_inicial.csv` | 200 registros en `productos` | **Completo (100%)** |
| **Códigos de barras / Código interno** | Ítems 1 a 200 | Códigos `'1'` a `'200'` | Códigos `'1'` a `'200'` (`UNIQUE KEY`) | **Completo (200/200)** |
| **Categorías del sistema** | 8 categorías del estudio | 8 categorías aprobadas | 8 categorías asociadas (`id_categoria` 1 a 8) | **Aprobadas por el equipo** |
| **Stock total cuaderno (teórico)** | 2,546 unidades | N/A (cuaderno manual pre-test) | N/A (el sistema no almacena cuaderno manual) | **Insumo de referencia** |
| **Stock total físico pre-test** | 2,643 unidades | 2,643 unidades en columna `stock_pretest_und` | 2,643 unidades en histórico del pre-test | **Línea base pre-test intacta** |
| **Unidades caducadas pre-test** | 34 unidades (19 productos) | 34 unidades retiradas el 20/09/2026 | 0 unidades caducadas en sistema | **Retiradas el 20/09/2026 (Anexo 09)** |
| **Stock inicial definitivo del sistema** | 2,643 unidades ($O_1$) | 2,638 unidades en `stock_inicial_sistema_und` | **2,638.00 unidades** (`stock_actual`) | **Conforme con Anexo N°09** |
| **Inventario pre-test a costo ($O_1$)** | **S/ 8,860.73** | S/ 8,860.73 en insumos del pre-test | Línea base del pre-test para cálculo de IPP | **Línea base pre-test intacta** |
| **Inventario inicial cargado a costo** | S/ 8,860.73 ($O_1$) | **S/ 8,919.84** en `valor_costo_pen` | **S/ 8,919.84** (`SUM(stock_actual * costo_estudio)`) | **Conforme con Anexo N°09** |
| **Inventario inicial a precio venta** | S/ 10,291.20 ($O_1$) | **S/ 10,353.70** calculado con precios venta | **S/ 10,353.70** (`SUM(stock_actual * precio_venta)`) | **Conforme con Anexo N°09** |
| **Productos perecibles identificados** | 33 productos | 33 perecibles catalogados | 33 registros con `es_perecible = 1` | **Completo (33/33)** |
| **Lotes iniciales creados** | N/A | 32 lotes (ítem 75 con stock 0 no genera lote) | **32 lotes** en tabla `lotes` | **Completo (32/32)** |
| **Stock amparado en lotes** | 276 unidades ($O_1$) | 305 unidades vigentes en perecibles | **305.00 unidades** en `lotes.cantidad_disponible` | **Completo (305/305)** |
| **Movimientos en Kardex** | N/A | 200 cargas iniciales al 03/10/2026 | 200 filas con tipo `'Stock inicial'` | **Completo (200/200)** |
| **Fecha de registro en Kardex** | N/A | 03/10/2026 (instalación) | `2026-10-03 08:00:00` | **Conforme con Respuesta 17** |
| **Pérdida por caducidad pre-test** | **S/ 113.98** (34 unidades) | Retiradas previamente el 20/09/2026 | 0 en tabla `mermas` (no computan en post-test) | **Pérdida histórica pre-test** |
| **Indicador IPP pre-test** | **1.29%** | S/ 113.98 / S/ 8,860.73 | Línea base del estudio ($O_1$) | **Referencia metodológica** |
| **Jornadas operativas TPP** | 15 con op. / 30 obs. | Medición externa con cronómetro manual | Externo a BD (Anexo 07) | **Sin medición interna** |

---

## 3. Análisis Comparativo del Stock Cargado frente a Líneas Base

Al comparar el stock definitivo cargado en el sistema web frente a las referencias disponibles, se identifican con exactitud las variaciones:

### 3.1. Productos con Variación respecto al Pre-Test (20 Productos)
De los 200 productos del catálogo, exactamente **180 productos** mantienen el stock físico del pre-test sin alteración alguna. Los **20 productos** que presentan variaciones corresponden a los 19 perecibles intervenidos en el Anexo N°09 y al ítem 75 descontinuado:

| Ítem | Producto | Stock Pre-Test | Vencidas Retiradas | Repuestas Declaradas | Máximo Posible | Stock Inicial Sistema | Variación Neta | Origen en Anexo N°09 |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **30** | Platano de Isla | 8 | 3 | 10 | 15 | **12** | +4 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **37** | Panetón pequeño | 6 | 2 | 9 | 13 | **11** | +5 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **75** | Cheetos queso 30 g | 6 | 0 | 0 | 6 | **0** | -6 | `ANEXO09_DESCONTINUADO` |
| **98** | Torta de chocolate | 8 | 2 | 5 | 11 | **11** | +3 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **99** | Queque de Naranja | 6 | 1 | 5 | 10 | **9** | +3 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **147** | Chocolatada Puravida 180 ml | 4 | 1 | 6 | 9 | **5** | +1 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **157** | Leche en polvo Anchor 400 g | 7 | 1 | 6 | 12 | **12** | +5 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **162** | Yogurt Gloria vaso 150 g | 15 | 1 | 9 | 23 | **8** | -7 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **163** | Queso fresco 250 g | 10 | 4 | 8 | 14 | **12** | +2 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **164** | Queso edam rebanado 100 g | 12 | 1 | 15 | 26 | **6** | -6 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **165** | Queso mozzarella 200 g | 15 | 2 | 10 | 23 | **7** | -8 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **166** | Mantequilla Gloria con sal 90 g | 9 | 1 | 7 | 15 | **13** | +4 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **169** | Pan de molde Bimbo blanco grande | 9 | 1 | 8 | 16 | **16** | +7 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **170** | Pan de molde integral Bimbo | 7 | 1 | 6 | 12 | **5** | -2 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **171** | Pan para hot dog Bimbo 6 un | 8 | 2 | 6 | 12 | **12** | +4 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **172** | Salchicha tipo hot dog San Fernando 250 g | 7 | 2 | 9 | 14 | **5** | -2 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **173** | Jamonada Braedt 100 g | 10 | 1 | 4 | 13 | **8** | -2 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **174** | Pan de bolsa caracol | 12 | 2 | 20 | 30 | **9** | -3 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **175** | Mortadela 100 g | 5 | 2 | 7 | 10 | **8** | +3 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |
| **176** | Bizcochos | 24 | 4 | 10 | 30 | **14** | -10 | `ANEXO09_PERECIBLE_CON_VENCIDAS` |

### 3.2. Verificación de Integridad del Balance Físico en los 19 Perecibles
En los 19 productos perecibles intervenidos en el Anexo N°09, se verificó formalmente la cota física:
$$\text{Stock Inicial Sistema} \le \text{Stock Pre-Test} - \text{Vencidas Retiradas} + \text{Repuestas Declaradas}$$

Los valores de los ítems 37, 99, 163 y 175 que presentaban inconsistencias de tipeo preliminares fueron corregidos por el equipo en la versión oficial vigente del anexo:
- **Ítem 37 (Panetón pequeño):** $11 \le 6 - 2 + 9 = 13$ (Conforme, saldo restante tras 2 ventas).
- **Ítem 99 (Queque de Naranja):** $9 \le 6 - 1 + 5 = 10$ (Conforme, saldo restante tras 1 venta).
- **Ítem 163 (Queso fresco 250 g):** $12 \le 10 - 4 + 8 = 14$ (Conforme, saldo restante tras 2 ventas).
- **Ítem 175 (Mortadela 100 g):** $8 \le 5 - 2 + 7 = 10$ (Conforme, saldo restante tras 2 ventas).

En todos los casos, el stock inicial cargado al 03/10/2026 es menor o igual al máximo físicamente posible, reflejando de forma coherente las ventas comerciales ocurridas entre el 20/09/2026 y el 03/10/2026.

---

## 4. Limitación Metodológica del Saldo Inicial de 181 Productos

> [!IMPORTANT]
> **Declaración de Limitación Metodológica para la Tesis:**  
> El saldo inicial de los 180 productos estables y del ítem 75 cargado al sistema web el 03/10/2026 corresponde estrictamente a las cifras del conteo físico del pre-test ejecutado entre el **17 de agosto y el 17 de septiembre de 2026**.  
> Durante el lapso de 16 días transcurrido entre el cierre del pre-test y la instalación del sistema en tienda (03/10/2026), el minimarket continuó operando comercialmente, por lo que existieron ventas y rotaciones de inventario no computadas en dicho saldo de partida.  
> Esta discrepancia entre el inventario real de tienda al 03/10/2026 y el saldo contable inicial cargado constituye una **limitación metodológica formal** que incidirá en los resultados del indicador de Exactitud de Registro de Inventario ($IRA$) durante los conteos físicos del post-test, debiendo ser informada transparentemente en el cuerpo del informe de investigación.

---

## 5. Consultas de Verificación y Evidencia Real en MySQL Local

Tras la ejecución del script [`004_cargar_catalogo_200_v2.sql`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql) con `@CONFIRMAR_LIMPIEZA = 1`, se ejecutaron las consultas de control obteniendo las siguientes salidas reales:

### Consulta 1: Verificación de Totales del Catálogo
```sql
SELECT 
    COUNT(*) AS total_productos,
    SUM(stock_actual) AS stock_total,
    ROUND(SUM(stock_actual * costo_estudio), 2) AS inventario_valorizado_costo,
    ROUND(SUM(stock_actual * precio_venta), 2) AS inventario_valorizado_venta,
    SUM(es_perecible = 1) AS total_perecibles,
    SUM(codigo_barras IS NULL) AS sin_codigo_barras
FROM productos;
```
**Resultado real obtenido:**
```text
total_productos: 200
stock_total: 2638.00
inventario_valorizado_costo: 8919.84
inventario_valorizado_venta: 10353.70
total_perecibles: 33
sin_codigo_barras: 0
```

### Consulta 2: Verificación de Lotes Creados y Control de Descontinuados
```sql
SELECT 
    COUNT(*) AS total_lotes, 
    SUM(cantidad_disponible) AS stock_lotes,
    ROUND(SUM(cantidad_disponible * costo_unitario), 2) AS valor_lotes_costo
FROM lotes;

-- Verificación de exclusión de lote para ítem 75 (Cheetos queso 30 g)
SELECT p.id_producto, p.nombre, p.stock_actual, COUNT(l.id_lote) AS lotes_asociados
FROM productos p
LEFT JOIN lotes l ON l.id_producto = p.id_producto
WHERE p.id_producto = 75
GROUP BY p.id_producto, p.nombre, p.stock_actual;
```
**Resultado real obtenido:**
```text
total_lotes: 32
stock_lotes: 305.00
valor_lotes_costo: 1137.38

id_producto: 75 | nombre: Cheetos queso 30 g | stock_actual: 0.00 | lotes_asociados: 0
```

### Consulta 3: Control de Inconsistencias entre Stock y Lotes
```sql
SELECT * FROM v_inconsistencias_lotes;
```
**Resultado real obtenido:**
```text
0 filas retornadas (Consistencia íntegra al 100% en los 33 productos perecibles).
```

### Consulta 4: Trazabilidad en Kardex (`movimientos_inventario`)
```sql
SELECT 
    tipo, 
    COUNT(*) AS cantidad_movimientos, 
    SUM(cantidad) AS unidades_movidas,
    MIN(fecha) AS fecha_inicio,
    MAX(fecha) AS fecha_fin
FROM movimientos_inventario
GROUP BY tipo;
```
**Resultado real obtenido:**
```text
tipo: Stock inicial
cantidad_movimientos: 200
unidades_movidas: 2638.00
fecha_inicio: 2026-10-03 08:00:00
fecha_fin: 2026-10-03 08:00:00
```
