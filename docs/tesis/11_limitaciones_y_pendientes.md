# 11. Limitaciones del Sistema, Deuda Técnica y Pendientes

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 21 de noviembre de 2026 (Ronda 4 — Corrección RF06 y Cierre Documental)  
**Propósito:** Identificación transparente de brechas técnicas, riesgos operativos para la investigación y oportunidades de mejora  
**Fuente:** Inspección del código fuente, análisis de endpoints, esquemas SQL y directrices de la tesis  

---

## 1. Deuda Técnica y Limitaciones Observables en el Código

Tras la auditoría estática y dinámica del repositorio, se identifican las siguientes limitaciones técnicas y metodológicas:

### 1.1. Medición del Indicador TPP Externa al Sistema
- **Situación en el código:** El backend registra marcas de tiempo discretas (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`) al guardar compras, ventas y conteos. El sistema no incluye cronómetro ni campos para registrar la duración de la interacción humana física.
- **Clarificación metodológica:** El equipo de investigación confirmó que, de forma análoga al pre-test, el TPP en el post-test se mide con **cronómetro externo mediante la ficha de observación estandarizada (Anexo 07 de `Proyecto de Tesis - Resultados v2.pdf`)**, cronometrando la manipulación física por lote operativo. El sistema web no realiza esta medición ni se esperaba que la realizara; su función metodológica en este indicador es suministrar el registro transaccional objetivo de operaciones diarias como respaldo de actividad.

### 1.2. Desacoplamiento del Ajuste de Stock tras el Cierre de Conteo Físico
- **Situación en el código:** El procedimiento `sp_cerrar_conteo` (`database/migrations/001_estudio.sql:483`) calcula el indicador $IRA$ comparando `stock_fisico` contra `stock_logico`, pero **no actualiza automáticamente `productos.stock_actual`**.
- **Justificación técnica:** Esta separación fue diseñada deliberadamente para no alterar el kardex ni sobreescribir el historial antes de auditar posibles descuadres. Sin embargo, implica que, si el negocio desea sincronizar su inventario contable con el inventario físico contado, debe realizarse un ajuste manual en el kardex (`tipo = 'Ajuste'`). El equipo confirmó que durante la investigación el stock permanece intacto tras los conteos (Respuesta N°07).

### 1.3. Efecto Metodológico del Ítem 75 (Cheetos queso 30 g) en el Indicador IRA
- **Situación en el catálogo:** El ítem 75 es un producto descontinuado que se cargó al sistema con `stock_actual = 0.00` y sin lote de caducidad (Respuesta N°20).
- **Implicancia metodológica:** Un ítem con stock cero y sin movimientos transaccionales arroja coincidencia matemática automática en una auditoría física ($\text{stock\_logico} = 0$, $\text{stock\_fisico} = 0$, $\text{exacto} = 1$), computando como registro exacto en el numerador del $IRA$.
- **Recomendación para la tesis:** La investigación reportará oficialmente el indicador sobre los **200 productos del censo** para preservar la comparación pareada con el pre-test ($O_1$). No obstante, se **recomienda como soporte un análisis de sensibilidad con 199 productos** (excluyendo el ítem 75), demostrando que la efectividad del sistema radica en la gestión de mercadería activa. Esta decisión final queda en manos del equipo de investigación y su asesor metodológico.

### 1.4. Limitación del Saldo Inicial de 181 Productos sin Conteo al 03/10/2026
- **Situación metodológica:** Los 180 productos que no presentaron mermas en el pre-test y el ítem 75 fueron cargados al sistema el 03/10/2026 con las cantidades del conteo del pre-test (17/08 al 17/09/2026), sin reflejar las ventas ocurridas en la tienda durante el intervalo previo a la instalación.
- **Impacto:** Constituye una limitación formal del estudio que debe declararse con transparencia, ya que afectará el saldo inicial y las discrepancias de inventario ($IRA$) durante los primeros conteos del post-test.

### 1.5. Agregaciones del Dashboard en el Cliente
- **Situación en el código:** En `frontend/src/pages/DashboardPage.tsx`, métricas como el flujo de caja de 7 días, productos con stock bajo y valorización se calculan en el navegador descargando arreglos completos de productos y ventas, en lugar de consultar endpoints dedicados con agregaciones SQL (`SUM()`, `GROUP BY`).
- **Impacto:** Funciona de forma fluida con el catálogo de 200 ítems del minimarket, pero representaría una penalización de rendimiento con catálogos masivos.

### 1.6. Módulo de Clientes No Expuesto en la Interfaz
- **Situación en el código:** La tabla `clientes` existe en la base de datos y la entidad `Venta` posee una relación de clave foránea (`id_cliente`). No obstante, en `frontend/src/pages/VentasPage.tsx`, todas las ventas se emiten de forma predeterminada asociadas al cliente genérico (`id_cliente = 1`, `'Público en General'`), sin una interfaz para dar de alta clientes frecuentes con RUC/DNI (política de rapidez en mostrador, Respuesta N°08).

### 1.7. Alertas de Vencimiento: Corregido el 21/11/2026; no estaba corregido ni verificado durante el post-test (pendiente A5) (RF06 / CP-09)
- **Situación histórica:** La vista `v_lotes_estado` generaba la columna `estado` bajo intercalación `utf8mb4_0900_ai_ci`, mientras que el driver `mysql2` del backend enviaba consultas filtradas con `utf8mb4_unicode_ci`. Esto produjo el error HTTP 500 (*Illegal mix of collations*) al consultar `GET /api/lotes/alertas?estado=Por vencer` durante las pruebas del 12/11/2026.
- **Corrección técnica aplicada (21/11/2026):** Se implementó la migración `database/migrations/002_fix_rf06_collation_v_lotes_estado.sql` (reversión en `database/rollback/002_fix_rf06_collation_v_lotes_estado_rollback.sql`), fijando la intercalación explícita `COLLATE utf8mb4_unicode_ci` en la columna `estado`. La re-ejecución de CP-09 arrojó `HTTP 200 OK`, listando 18 lotes por vencer.
- **Limitación metodológica del post-test:** En el entorno local de desarrollo donde se verificó, las alertas arrojaban error 500 en runtime; en la tienda, en los 19 retiros por caducidad registrados durante el post-test (04/10 al 04/11/2026), **ninguno fue alertado por el sistema** (`sistema_alerto_antes = 'No'`). Esto condiciona la interpretación del indicador IPP, dado que la reducción de mermas no puede atribuirse formalmente al funcionamiento de la alerta visual de caducidad en dicho periodo.
- **Cuestión abierta (`PENDIENTE`):** No se dispone de datos empíricos para determinar si la computadora de la tienda presentaba exactamente el mismo error al abrir `/vencimientos` durante el post-test (Pregunta abierta 5). Hasta que el equipo lo confirme formalmente en la tienda física, este punto permanece como `PENDIENTE` sin afirmar ni negar.

### 1.8. Ausencia de Período de Adaptación Previo con el Sistema Instalado
- **Situación observada:** Sistema instalado y capacitación realizada el 03/10/2026. La marcha blanca declarada en el cronograma (18/09 al 03/10/2026) no se ejecutó con el sistema instalado; el soporte durante el post-test fue presencial e inmediato.
- **Impacto metodológico:** La ausencia de un período de rodaje o marcha blanca previo a la toma de datos con el software en la tienda constituye una limitación formal del estudio. El personal inició el uso operativo directamente con el arranque del post-test el 04/10/2026. No se afirma uso del sistema antes del 03/10/2026.

---

## 2. Riesgos para la Investigación y Operación en Producción

| Riesgo Detectado | Área Afectada | Severidad | Mitigación Recomendada |
| :--- | :---: | :---: | :--- |
| **Capacitación y puesta en marcha (CPM) y ausencia de marcha blanca en tienda** | Metodología / Tesis | **Alta** | Sistema instalado y capacitación realizada el 03/10/2026. La marcha blanca declarada en el cronograma (18/09 al 03/10/2026) no se ejecutó con el sistema instalado; el soporte durante el post-test fue presencial e inmediato. Indicador renombrado como **CPM (capacitación y puesta en marcha)**. Criterio: capacitación realizada antes del post-test y sistema instalado y operativo al iniciar el post-test. Estado: `PENDIENTE` hasta que el Anexo N°08 tenga horas, duración, incidencias y fechas de firma. |
| **Limitación del saldo inicial de 181 productos** | Metodología / Tesis | **Alta** | Los 180 productos estables y el ítem 75 se cargaron con el stock del pre-test (17/08 al 17/09/2026) sin reflejar ventas intermedias ocurridas hasta el 03/10/2026. Es una limitación formal que incidirá en el IRA del post-test. |
| **Efecto metodológico del Ítem 75 en el IRA** | Metodología / Tesis | **Media** | Producto descontinuado cargado con stock 0.00 sin lote; arroja coincidencia exacta automática en las auditorías del post-test. Se recomienda un análisis de sensibilidad con 199 productos ($n=199$) complementario al censo formal ($n=200$). |
| **Integridad del balance físico en el Anexo 09** | Datos / Tesis | **Baja (Subsanada)** | Los errores de tipeo detectados preliminarmente en los ítems 37, 99, 163 y 175 fueron corregidos por el equipo en la versión formalizada del Anexo N°09 (03/10/2026), cumpliéndose en los 19 perecibles la condición física $\text{Stock Inicial} \le \text{Pre-test} - \text{Vencidas} + \text{Repuestas}$. |
| **Riesgo metodológico sobre la hipótesis $H_{1b}$ (TPP)** | Metodología / Tesis | **Media** | Al descartar el uso de lector de códigos de barras y definir los códigos internos del 1 al 200 por teclado, la agilidad en la digitación influye en los tiempos cronometrados externamente. Se mitiga mediante capacitación previa en la digitación ágil de los códigos de mayor rotación. |
| **Comunicaciones en HTTP plano** | Seguridad | **Media** | No existe configuración de HTTPS ni certificados TLS en el repositorio. Al operar en `localhost` dentro de la máquina física del minimarket el riesgo es bajo, pero si se habilita acceso por red local debe anteponerse un proxy inverso con SSL. |
| **Pérdida de sesión por token JWT no renovable** | Usabilidad | **Baja** | El token JWT expira en 8 horas sin refresh token. Si expira durante la atención en caja, la venta fallará con código 401 y el operador deberá iniciar sesión nuevamente. |

---

## 3. Catálogo de Mejoras Sugeridas (Futuras Versiones)

1. **Módulo de Ajuste Automatizado de Inventario:** Desarrollar un procedimiento `sp_ajustar_stock_conteo(id_conteo)` que, previa autorización del Administrador, alinee el stock del sistema con el conteo físico generando automáticamente movimientos de tipo `'Ajuste'` en el kardex.
2. **Telemetría Opcional de Tiempos Internos en Software:** Como mejora futura, se podría implementar una medición automática de tiempos dentro del sistema (por ejemplo, desde la apertura del carrito hasta la respuesta de la API). No obstante, se aclara rigurosamente que **esta métrica interna no sería metodológicamente comparable con el pre-test**, ya que el cronómetro manual del pre-test incluye el tiempo físico que el personal tarda en tomar el producto de la repisa o mostrador y verificarlo físicamente.
3. **Carga Masiva desde Excel en la Interfaz Gráfica:** Habilitar un botón en `/productos` que permita importar directamente el catálogo y stock inicial desde un archivo `.xlsx` o `.csv` utilizando la librería `xlsx` ya instalada.
4. **Respaldos Automatizados de Base de Datos:** Configurar un script programado de volcado lógico diario (`mysqldump`) para garantizar la persistencia de los 30 días de datos del post-test ante fallas de hardware.
