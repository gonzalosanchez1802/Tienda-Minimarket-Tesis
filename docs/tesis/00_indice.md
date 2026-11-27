# Índice General de la Documentación del Sistema Web

**Proyecto de Tesis:** "Efecto de la implementación de un sistema web en la gestión de inventarios del minimarket Mafer, Collique, Lima - 2026"  
**Institución:** Universidad Privada del Norte (UPN) — Facultad de Ingeniería, Carrera de Ingeniería de Sistemas Computacionales  
**Documento formal de referencia:** `Proyecto de Tesis - Resultados v2.pdf` (reemplaza formalmente a `G12-Proyecto de Tesis.pdf`)  
**Fecha de consolidación:** 21 de noviembre de 2026 (Ronda 4 — Corrección RF06 y Cierre Documental)  
**Ubicación principal:** `docs/tesis/`  
**Guía de pendientes para fase posterior:** [`PENDIENTES_FASE_POSTERIOR.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/PENDIENTES_FASE_POSTERIOR.md)

---

## 1. Documentos Técnicos y Metodológicos de la Tesis

| Documento | Título del Documento | Descripción del Contenido | Estado de Revisión |
| :---: | :--- | :--- | :---: |
| [`PENDIENTES_FASE_POSTERIOR.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/PENDIENTES_FASE_POSTERIOR.md) | Pendientes para la Fase Posterior (Cierre de Ronda 4) | **Documento central de trabajo para la fase posterior.** Inventario consolidado de los 5 puntos abiertos (análisis de sensibilidad ítem 75, caducidad lácteos, identificación 30 jornadas, acta Anexo 08 CPM y comprobación de error en tienda). | **Activo / Pendiente (Ronda 4)** |
| [`00_resumen_ejecutivo.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/00_resumen_ejecutivo.md) | Resumen Ejecutivo del Sistema | Síntesis ejecutiva del sistema, arquitectura, stack tecnológico, catálogo de 200 ítems (2,638 und, S/ 8,919.84 a costo), 32 lotes perecibles, indicador CPM, CRF dual ($87.50\%$ en post-test vs $100.00\%$ re-verificado tras corrección de RF06 el 21/11/2026) y balance real de pruebas. | **Corregido (Ronda 4)** |
| [`00_indice.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/00_indice.md) | Índice General de la Documentación | Estructura completa de navegación, mapa de documentos técnicos, scripts de verificación, clasificaciones, parches y fuentes del estudio. | **Actualizado (Ronda 4)** |
| [`_progreso.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_progreso.md) | Control de Progreso y Bitácora | Registro del avance de las cuatro rondas de trabajo: T1-T9 (Ronda 1), R1-R12 (Ronda 2), P1-P7 (Ronda 3) y tareas A1-A5 y B1-B3 (Ronda 4). | **Actualizado (Ronda 4)** |
| [`CHANGELOG_correcciones.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/CHANGELOG_correcciones.md) | Bitácora de Correcciones (Rondas 1 a 4) | Registro exhaustivo de cambios aplicados a la documentación y base de datos, justificación metodológica y evidencias de ejecución empírica. | **Actualizado (Ronda 4)** |
| [`01_arquitectura_y_stack.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/01_arquitectura_y_stack.md) | Arquitectura y Stack Tecnológico | Stack con versiones de `package.json` unificadas, diagrama Mermaid de componentes lógicos, despliegue local en la computadora del negocio y búsqueda por código interno (1 a 200) mediante teclado. | **Estable** |
| [`02_requisitos_funcionales.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/02_requisitos_funcionales.md) | Requisitos Funcionales y No Funcionales | Matriz RF01–RF08 evidenciada en código. RF06 pasa a *Implementado (corregido el 21/11/2026, verificado con CP-09)* con nota de Parcial durante post-test. Mediciones separadas de CRF: 87.50% (post-test) vs 100.00% (post-corrección). | **Corregido (Ronda 4)** |
| [`03_modelo_de_datos.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/03_modelo_de_datos.md) | Modelo de Datos y Esquema de BD | Motor MySQL 8.0, diagrama Entidad-Relación Mermaid (`erDiagram`), diccionario de las 16 tablas, vistas, triggers y mapeo explícito de campos de auditoría y costo. | **Estable** |
| [`04_modulos_y_flujos.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/04_modulos_y_flujos.md) | Módulos Funcionales y Flujos | Detalle operativo de compras, conteos y ventas con diagramas de secuencia Mermaid para entrada de lote, conteo físico ($IRA$) y salida POS ($FEFO$). | **Estable** |
| [`05_roles_permisos_y_seguridad.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/05_roles_permisos_y_seguridad.md) | Seguridad, Roles y Permisos | Matriz RBAC con 2 perfiles confirmados (Administrador y Cajero), ciclo de tokens JWT, almacenamiento con hash bcrypt y pautas de respaldo `mysqldump` sin secretos expuestos. | **Estable** |
| [`06_trazabilidad_indicadores_tesis.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/06_trazabilidad_indicadores_tesis.md) | Trazabilidad de Indicadores de Tesis | Trazabilidad metodológica de variables ($IRA$, $TPP$, $IPP$). Nueva sección de medición borrador del post-test (IRA 86.50%, 19 retiros por S/ 72.14 sin alerta). Renombrado de indicador CPM (capacitación y puesta en marcha). Doble medición de CRF (87.50% vs 100.00%). | **Corregido (Ronda 4)** |
| [`07_registro_de_uso_y_auditoria.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/07_registro_de_uso_y_auditoria.md) | Registro de Uso y Auditoría (CRS) | Soporte del indicador de uso efectivo ($CRS$). Numerador en sistema y denominador en bitácora física de 30 jornadas (dentro de los 32 días de la fase). Consultas SQL parametrizadas con variables y CTE recursivo en MySQL 8.0. | **Estable** |
| [`08_despliegue_y_puesta_en_marcha.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/08_despliegue_y_puesta_en_marcha.md) | Despliegue y Puesta en Marcha | Fecha real de instalación del sistema el 03/10/2026. Indicador CPM (capacitación y puesta en marcha) con soporte presencial e inmediato durante el post-test. Despliegue en localhost y migración 002 documentada. | **Corregido (Ronda 4)** |
| [`09_pruebas_y_calidad.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/09_pruebas_y_calidad.md) | Pruebas y Calidad de Software | Historial de CP-09 (12/11/2026, Fallido) preservado y agregada re-ejecución (21/11/2026, Aprobado). Balance dual de pruebas: 10/11 en post-test (CRF 87.50%) y 11/11 post-corrección (CRF 100.00%). | **Corregido (Ronda 4)** |
| [`10_historial_y_metodologia.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/10_historial_y_metodologia.md) | Historial de Git y Metodología | Cronología fáctica completa integrada: instalación y capacitación el 03/10/2026, soporte presencial en post-test, indicador CPM, historial de Git, reglas .gitignore y lista para git add. | **Corregido (Ronda 4)** |
| [`11_limitaciones_y_pendientes.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/11_limitaciones_y_pendientes.md) | Limitaciones y Deuda Técnica | Sección 1.7 actualizada ("Corregido el 21/11/2026; no estuvo operativo durante el post-test"). Limitación documentada de 19 retiros sin alerta previa en post-test. Ausencia de rodaje previo al 03/10 (CPM). Pregunta abierta 5 registrada. | **Corregido (Ronda 4)** |
| [`12_evidencias_para_capturar.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/12_evidencias_para_capturar.md) | Catálogo de Evidencias Visuales | Guía de 19 capturas con catálogo definitivo cargado (2,638 unidades, S/ 8,919.84). Prevención de pantallas vacías y protección de datos personales. | **Estable** |
| [`13_preguntas_para_el_equipo.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/13_preguntas_para_el_equipo.md) | Preguntas para el Equipo | Preguntas 01 a 24 marcadas formalmente como **Respondidas** (incluyendo preguntas 21 a 24 de la Ronda 4). Sección 2 con las 5 preguntas abiertas consolidadas como PENDIENTE. | **Corregido (Ronda 4)** |
| [`14_verificacion_datos_pretest.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/14_verificacion_datos_pretest.md) | Verificación de Datos del Pre-Test | Auditoría integral y comparativa de los 200 productos contra Anexo N°09: 180 ítems idénticos y 20 con diferencias. Dictamen asignado: **B. Parcial (Definitivo según Anexo N°09, con limitaciones metodológicas documentadas)**. | **Estable** |

---

## 2. Scripts y Herramientas de Verificación Técnica

Ubicados en la carpeta [`docs/tesis/_verificacion/`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/) y [`database/`](file:///d:/Paginas%20webs/Tienda%20minimarket/database/):

| Archivo | Tipo | Descripción |
| :--- | :---: | :--- |
| [`database/migrations/002_fix_rf06_collation_v_lotes_estado.sql`](file:///d:/Paginas%20webs/Tienda%20minimarket/database/migrations/002_fix_rf06_collation_v_lotes_estado.sql) | Migración SQL | Migración idempotente que recrea la vista `v_lotes_estado` con `COLLATE utf8mb4_unicode_ci` explícito en la columna `estado`. |
| [`database/rollback/002_fix_rf06_collation_v_lotes_estado_rollback.sql`](file:///d:/Paginas%20webs/Tienda%20minimarket/database/rollback/002_fix_rf06_collation_v_lotes_estado_rollback.sql) | Rollback SQL | Script de reversión que restaura la definición original de `v_lotes_estado` de la migración `001_estudio.sql`. |
| [`docs/tesis/_verificacion/aplicar_correccion_rf06_en_tienda.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/aplicar_correccion_rf06_en_tienda.md) | Guía Operativa MD | Procedimiento paso a paso para que el equipo aplique la corrección de RF06 en la computadora física de la tienda con seguridad y respaldo. |
| [`docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql) | Script SQL | Script seguro e idempotente de carga del catálogo definitivo con códigos internos '1' a '200', stock inicial definitivo de 2,638 unidades ($S/\ 8,919.84$ a costo) según Anexo N°09, fecha de instalación `@fecha_inicio_sistema = '2026-10-03'`, 32 lotes perecibles y 200 movimientos de kardex iniciales. |
| [`docs/tesis/_verificacion/categorias_propuestas.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/categorias_propuestas.csv) | Archivo CSV | Asignación de los 200 productos del pre-test a las categorías del sistema web, con estado `Aprobada por el equipo` e ítem 73 asignado a Snacks. |
| [`docs/tesis/_verificacion/clasificacion_perecibles.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/clasificacion_perecibles.csv) | Archivo CSV | Clasificación formal de los 33 productos perecibles en frescos (10 ítems, 7 días), envasados (12 ítems, 60 días) y refrigerados (11 ítems, grupo `REVISAR`, 7 días provisionales bajo criterio conservador). |
| [`docs/tesis/_verificacion/plantilla_crs.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/plantilla_crs.csv) | Archivo CSV | Plantilla estructurada para el registro manual de las 30 jornadas del post-test ($CRS$), con campos para operaciones realizadas, registradas y cobertura porcentual diaria. |

---

## 3. Datos Primarios e Insumos Metodológicos

Ubicados en las carpetas [`docs/tesis/_insumos/`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/) y [`docs/tesis/_insumos/datos/`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/datos/):

| Archivo | Filas / Registros | Descripción y Totales Verificados |
| :--- | :---: | :--- |
| [`posttest_ira_items.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/datos/posttest_ira_items.csv) | 200 productos | Insumo primario del post-test (Anexo N°04 borrador): 173 ítems exactos (86.50%), 1,826 unidades en sistema vs 1,789 unidades físicas contadas al 04/11/2026. |
| [`posttest_retiros_caducidad.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/datos/posttest_retiros_caducidad.csv) | 19 retiros | Insumo primario de mermas del post-test (Anexo N°05 borrador): 19 unidades de 19 productos (S/ 72.14 a costo). En los 19 casos la columna de alerta previa dice "No". |
| [`anexo09_stock_inicial.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/datos/anexo09_stock_inicial.csv) | 200 productos | Insumo primario oficial del equipo: inventario físico definitivo al 03/10/2026. Stock total: 2,638 unidades físicas, Costo total: S/ 8,919.84, Venta total: S/ 10,353.70. |
| [`03_RESPUESTAS_DEL_EQUIPO.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/03_RESPUESTAS_DEL_EQUIPO.md) | Documento | Respuestas oficiales recibidas del equipo de investigación para las preguntas 01 a 24 (incluyendo cierre de post-test, retiros por caducidad, solicitud de corrección de RF06 y resultados preliminares). |
| [`pretest_ira.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/datos/pretest_ira.csv) | 200 productos | Conteo pre-test $O_1$: Stock cuaderno = 2,546 und, Stock físico = 2,643 und, Ítems exactos = 158 ($IRA = 79.00\%$). |
| [`pretest_ipp.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/datos/pretest_ipp.csv) | 200 productos | Pérdidas pre-test $O_1$: 19 ítems perecibles con caducidad, 34 unidades caducadas descartadas físicamente. Costo total inventario = S/ 8,860.73, Costo caducidad = S/ 113.98 ($IPP = 1.29\%$). |
| [`pretest_tpp.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/datos/pretest_tpp.csv) | 30 jornadas | Tiempos de pedido pre-test $O_1$: 15 días con operaciones (> 0), promedio de 2.28 segundos por lote medido externamente con cronómetro (Anexo 07). |
| [`contexto-tecnico.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/contexto-tecnico.md) | Documento | Guía técnica y resumen inicial de insumos provistos para el estudio (10 de noviembre de 2026). |
| [`01_CONTEXTO_TESIS.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/01_CONTEXTO_TESIS.md) | Documento | Marco de referencia y contextualización de la investigación para el sistema web. |
| [`02_VERIFICACION_DATOS_PRETEST.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_insumos/02_VERIFICACION_DATOS_PRETEST.md) | Documento | Especificaciones iniciales de verificación de datos del pre-test. |

---

## 4. Estado de Depuración y Limpieza del Repositorio

- Respaldos temporales organizados bajo `docs/tesis/_v3_respaldo/` y `docs/tesis/_v4_respaldo/` para preservar la trazabilidad entre rondas.
- Los volcados de base de datos se generan fuera del control de versiones (`.gitignore`), garantizando que ningún archivo `.sql` de respaldo se suba a GitHub ni contenga secretos.
- Toda la trazabilidad de cambios se encuentra consolidada en [`CHANGELOG_correcciones.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/CHANGELOG_correcciones.md) y [`_progreso.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_progreso.md).
