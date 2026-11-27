# Control de Elementos Pendientes y Cierre de la Fase de Tesis

**Proyecto:** Efecto de la implementación de un sistema web en la gestión de inventarios del minimarket Mafer, Collique, Lima — 2026  
**Fecha de emisión:** 21 de noviembre de 2026 (Consolidación tras Ronda 4 — Corrección RF06 y Cierre Documental)  
**Propósito:** Trazabilidad del cierre de elementos provisionales de las rondas anteriores y balance de cuestiones que permanecen abiertas para la culminación del informe de tesis.  
**Referencia operativa:** `PROMPT_RONDA4_RF06.md`  

---

## 1. Matriz de Seguimiento y Cierre de Elementos

| N° | Archivo Afectado | Elemento Evaluado | Estado Anterior (Ronda 3) | Estado Actual (Ronda 4) | Evidencia de Cierre o Motivo de Permanencia |
| :---: | :--- | :--- | :---: | :---: | :--- |
| **01** | [`docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql) | Carga de stock inicial de productos y lotes | **Cerrado** | **Cerrado** | Se cargaron formalmente las 2,638.00 unidades y S/ 8,919.84 a costo de compra (32 lotes con 305 unidades, 200 movimientos kardex al 03/10/2026) desde `anexo09_stock_inicial.csv`. |
| **02** | [`docs/tesis/14_verificacion_datos_pretest.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/14_verificacion_datos_pretest.md) | Dictamen general de verificación de datos | **Cerrado (Fijado)** | **Cerrado (Fijado)** | Dictamen definitivo fijado en **B. Parcial (Definitivo según Anexo N°09, con limitaciones metodológicas documentadas)**. |
| **03** | [`docs/tesis/_verificacion/clasificacion_perecibles.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/clasificacion_perecibles.csv) | Caducidad de perecibles refrigerados (11 ítems) | `ESTIMACIÓN, requiere confirmación` | **Sigue abierto** | Los 11 productos refrigerados continúan en el grupo `REVISAR` con 7 días bajo criterio conservador. Requiere ratificación formal de la administración de la tienda. |
| **04** | [`docs/tesis/06_trazabilidad_indicadores_tesis.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/06_trazabilidad_indicadores_tesis.md) | Redefinición formal de la marcha blanca y del indicador | `EN REDEFINICIÓN` | **Cerrado en Definición** | Sistema instalado y capacitación realizada el 03/10/2026. La marcha blanca declarada en el cronograma (18/09 al 03/10/2026) no se ejecutó con el sistema instalado; el soporte durante el post-test fue presencial e inmediato. Indicador renombrado formalmente como **CPM (capacitación y puesta en marcha)**. |
| **05** | [`docs/tesis/12_evidencias_para_capturar.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/12_evidencias_para_capturar.md) | Autorización para captura de pantallas manuales | **Cerrado** | **Cerrado** | Restricción levantada. Capturas autorizadas con el catálogo definitivo poblado en MySQL local. |
| **06** | [`docs/tesis/13_preguntas_para_el_equipo.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/13_preguntas_para_el_equipo.md) | Detalle de cierre de post-test y retiros por caducidad | `PENDIENTE: Post-test` | **Cerrado** | Preguntas 21 y 22 respondidas: corte al 04/11/2026 (`posttest_ira_items.csv`), 19 retiros por caducidad (ninguno alertado, `posttest_retiros_caducidad.csv`). |
| **07** | [`database/migrations/002_fix_rf06_collation_v_lotes_estado.sql`](file:///d:/Paginas%20webs/Tienda%20minimarket/database/migrations/002_fix_rf06_collation_v_lotes_estado.sql) | Corrección de intercalación en vista `v_lotes_estado` (RF06 / CP-09) | `PROPUESTA, pendiente de aplicación` | **Cerrado en Base Local** | Migración idempotente `002` aplicada y probada en entorno local el 21/11/2026. CP-09 superado (HTTP 200 OK, 18 lotes). Procedimiento entregado para tienda en `_verificacion/aplicar_correccion_rf06_en_tienda.md`. |

---

## 2. Puntos Abiertos Consolidados para la Fase Posterior (`PENDIENTE`)

Las siguientes 5 cuestiones permanecen formalmente abiertas para la fase final del estudio:

| N° | Archivo Afectado | Asunto Pendiente | Condición de Cierre |
| :---: | :--- | :--- | :--- |
| **01** | [`docs/tesis/11_limitaciones_y_pendientes.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/11_limitaciones_y_pendientes.md)<br>[`docs/tesis/14_verificacion_datos_pretest.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/14_verificacion_datos_pretest.md) | Destino de las 6 unidades pre-test del ítem 75 e inactivación en BD | La tienda debe informar el destino de las 6 unidades físicas y el equipo debe decidir si marca `activo = 0` en la tabla `productos`. |
| **02** | [`docs/tesis/_verificacion/clasificacion_perecibles.csv`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/clasificacion_perecibles.csv)<br>[`docs/tesis/13_preguntas_para_el_equipo.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/13_preguntas_para_el_equipo.md) | Clasificación definitiva de perecibles refrigerados (11 ítems) | Confirmación administrativa de la vida útil comercial (actualmente 7 días bajo criterio conservador en grupo `REVISAR`). |
| **03** | [`docs/tesis/07_registro_de_uso_y_auditoria.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/07_registro_de_uso_y_auditoria.md)<br>[`docs/tesis/13_preguntas_para_el_equipo.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/13_preguntas_para_el_equipo.md) | Identificación de 30 jornadas de observación dentro de los 32 días | Delimitación de los 2 días de descanso o exclusión en la bitácora física del post-test para el indicador CRS. |
| **04** | [`docs/tesis/08_despliegue_y_puesta_en_marcha.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/08_despliegue_y_puesta_en_marcha.md)<br>[`docs/tesis/13_preguntas_para_el_equipo.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/13_preguntas_para_el_equipo.md) | Acta de capacitación y puesta en marcha (Anexo N°08 / Indicador CPM) | Redacción formal y suscripción del Anexo N°08 consignando horas de sesión, duración, incidencias y firmas para validar el indicador CPM. |
| **05** | [`docs/tesis/11_limitaciones_y_pendientes.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/11_limitaciones_y_pendientes.md)<br>[`docs/tesis/13_preguntas_para_el_equipo.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/13_preguntas_para_el_equipo.md) | Verificación de error de alertas en la computadora física de la tienda | Confirmar si la computadora física de la tienda arrojó el mismo error HTTP 500 al consultar vencimientos durante el post-test (Pregunta abierta 5). |
