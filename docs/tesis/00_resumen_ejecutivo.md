# 00. Resumen Ejecutivo del Sistema Web

**Proyecto de Tesis:** "Efecto de la implementación de un sistema web en la gestión de inventarios del minimarket Mafer, Collique, Lima - 2026"  
**Institución:** Universidad Privada del Norte (UPN), Lima, Perú  
**Carrera:** Ingeniería de Sistemas Computacionales  
**Variable Independiente ($X$):** Implementación de un Sistema Web de Gestión de Inventarios  
**Variable Dependiente ($Y$):** Gestión de Inventarios (Indicadores: IRA, TPP, IPP)  
**Fecha de informe:** 21 de noviembre de 2026 (Ronda 4 — Corrección RF06 y Cierre Documental)  

---

## 1. Identificación y Propósito del Sistema

- **Nombre del Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer.
- **Propósito:** Automatizar y controlar integralmente los procesos de compras por lote con control de caducidad, registro de salidas por punto de venta (POS) bajo el principio FEFO, auditorías de inventario físico en tiempo real y valoración de mermas, reemplazando el registro manual en cuaderno para optimizar la exactitud de inventarios y reducir pérdidas por vencimiento.
- **Tipo de Aplicación:** Aplicación web desacoplada tipo Single Page Application (SPA) con backend modular RESTful y base de datos relacional gobernada por triggers de integridad transaccional.
- **Usuarios Previstos:** Propietaria / Administradora del negocio y personal de caja (Cajero).

---

## 2. Módulos Principales del Sistema

1. **Autenticación y Seguridad (RBAC):** Control de acceso por credenciales con JWT y roles diferenciados (Administrador y Cajero).
2. **Catálogo de Productos y Categorías:** Catálogo de 200 ítems del censo pre-test cargado en entorno local de desarrollo con códigos internos 1 a 200 (`'1'` a `'200'`), categorías aprobadas por el equipo y stock inicial definitivo cargado de 2,638 unidades valorizado a costo de compra ($S/\ 8,919.84$) y precio de venta ($S/\ 10,353.70$), de conformidad con el Anexo N°09 de la tesis (Dictamen B. Parcial, según [`14_verificacion_datos_pretest.md`](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/14_verificacion_datos_pretest.md)).
3. **Compras e Ingreso de Lotes (Entradas):** Abastecimiento de mercadería con registro obligatorio de fechas de caducidad en perecibles y creación automática de lotes.
4. **Punto de Venta POS (Salidas):** Facturación rápida mediante digitación de código interno o nombre en teclado, bloqueo por stock insuficiente y consumo FEFO de lotes vigentes.
5. **Auditoría y Conteo Físico (IRA):** Apertura de sesiones con congelamiento de stock lógico, captura de conteo físico y cálculo automático del IRA.
6. **Lotes y Alertas de Vencimiento:** Panel semafórico de monitoreo de caducidades (Vencido, Por vencer, Vigente) según umbral parametrizable.
7. **Bajas y Mermas por Caducidad (IPP):** Registro formal de descarte de productos expirados con valorización automática de pérdidas económicas.
8. **Kardex de Inventario:** Libro diario inmutable de todos los movimientos físicos con trazabilidad de fecha (arranque al 03/10/2026), usuario responsable y lote.
9. **Reportes Analíticos de Investigación:** Emisión de reportes de inventario valorizado, indicadores de tesis ($IRA, IPP$) y operaciones diarias ($CRS$) con exportación a Excel.
10. **Proveedores y Usuarios:** Mantenimiento de cuentas de acceso del personal y directorio de distribuidores mayoristas.

---

## 3. Tecnologías Principales y Versiones

| Componente | Tecnología | Versión | Archivo de Origen |
| :--- | :--- | :---: | :--- |
| **Frontend - SPA** | React | `19.2.8` | `frontend/package.json` |
| **Frontend - Compilador** | Vite | `8.2.0` | `frontend/package.json` |
| **Frontend - Lenguaje** | TypeScript | `6.0.2` | `frontend/package.json` |
| **Frontend - Estilos** | Tailwind CSS | `3.4.19` | `frontend/package.json` |
| **Frontend - Enrutamiento**| React Router DOM | `7.18.2` | `frontend/package.json` |
| **Backend - Framework** | NestJS | `11.0.1` | `backend/package.json` |
| **Backend - Lenguaje** | TypeScript | `5.7.3` | `backend/package.json` |
| **Backend - ORM** | TypeORM | `1.1.0` | `backend/package.json` |
| **Backend - Driver** | MySQL2 | `3.23.2` | `backend/package.json` |
| **Base de Datos - Motor** | MySQL Server | `8.0.40` | `database/tienda_minimarket.sql` |
| **Seguridad - Hashing** | bcrypt | `6.0.0` | `backend/package.json` |
| **Seguridad - Autenticación** | Passport / @nestjs/passport | `0.7.0` / `11.0.5` | `backend/package.json` |
| **Seguridad - Tokens** | Passport JWT / @nestjs/jwt | `4.0.1` / `11.0.2` | `backend/package.json` |

---

## 4. Estado General de Implementación de Requisitos (CRF)

A partir de la auditoría exhaustiva y ejecución empírica de casos de prueba documentada en `docs/tesis/02_requisitos_funcionales.md` y `docs/tesis/09_pruebas_y_calidad.md`, se presentan dos mediciones independientes para preservar la fidelidad temporal:

1. **CRF durante el Post-test (Medición del sistema tal como operó):**
   - **Requisitos implementados:** $7$ de $8$ ($87.50\%$) — RF01, RF02, RF03, RF04, RF05, RF07, RF08.
   - **Requisitos parciales:** $1$ ($12.50\%$) — RF06 (Alerta de vencimientos, fallido con HTTP 500 por conflicto de collations en MySQL en CP-09).
   - **Requisitos no implementados:** $0$ ($0.0\%$).
   $$\text{CRF}_{\text{post-test}} = \left( \frac{7}{8} \right) \times 100 = 87.50\%$$
   *(Por debajo del umbral mínimo del 90.0% fijado en el Anexo 06 de la tesis; describe estrictamente las condiciones del post-test).*

2. **Re-verificación Técnica tras la Corrección (21/11/2026):**
   - Tras aplicar la migración `database/migrations/002_fix_rf06_collation_v_lotes_estado.sql` en entorno local, el caso CP-09 fue re-ejecutado con resultado **Aprobado** (HTTP 200 OK, listando 18 lotes por vencer).
   - **Requisitos implementados:** $8$ de $8$ ($100.00\%$).
   $$\text{CRF}_{\text{post-corrección}} = \left( \frac{8}{8} \right) \times 100 = 100.00\%$$
   *(Certifica la resolución del defecto técnico sin modificar los registros del post-test).*

Como información complementaria sobre todo el sistema construido (10 módulos), la plataforma alcanzó un $\text{CRF}_{\text{global, post-test}} = 90.00\%$ ($9/10$) y alcanza el $100.00\%$ ($10/10$) tras la corrección.

---

## 5. Resultado de la Verificación y Balance de Ejecución

En cumplimiento estricto de las directrices metodológicas de verificación técnica, a continuación se presenta el balance transparente de lo que efectivamente se comprobó mediante comandos y lo que quedó clasificado como no ejecutado:

### 5.1. Comprobaciones Técnicas Realmente Ejecutadas (Evidencia Empírica)

1. **Control de integridad de insumos CSV del pre-test y Anexo 09:**
   - *Comando:* Scripts de validación automatizada en Python ejecutados sobre `docs/tesis/_insumos/datos/`.
   - *Resultado:* **Aprobado.** `anexo09_stock_inicial.csv` (200 filas, 2,638 unidades, S/ 8,919.84 a costo), `pretest_ira.csv` (200 filas, 2,643 unidades físicas), `pretest_ipp.csv` (200 filas, S/ 8,860.73 a costo, 34 unidades vencidas retiradas previamente).
2. **Carga controlada y validación del catálogo en base de datos local (Ronda 3):**
   - *Comando:* Ejecución de `docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql` en MySQL 8.0 local (`tienda_minimarket`) con `@CONFIRMAR_LIMPIEZA = 1`.
   - *Resultado:* **Aprobado.** Catálogo poblado con 200 productos, códigos internos '1' a '200', stock inicial definitivo de 2,638.00 unidades, S/ 8,919.84 a costo de compra, S/ 10,353.70 a precio de venta, 32 lotes creados (305 unidades, S/ 1,137.38 a costo) y 200 movimientos de kardex al 03/10/2026.
3. **Pruebas unitarias de backend:**
   - *Comando:* `npm test` en `backend/` (Jest 30.0.0).
   - *Resultado:* **Aprobado.** 1 suite pasada, 1 test pasado en 5.422 s (`AppController should return "Hello World!"`).
4. **Pruebas End-to-End (e2e) de backend:**
   - *Comando:* `npm run test:e2e` en `backend/` (Supertest / Jest).
   - *Resultado:* **Fallido.** Exit code 1. `app.e2e-spec.ts` arrojó `404 Not Found` en ruta raíz `GET /` debido a que la plantilla base de NestJS prueba `GET /` esperando `'Hello World!'`, pero `backend/src/app.module.ts` no registra `AppController` al montar solo módulos del negocio.
5. **Compilación de backend (TypeScript):**
   - *Comando:* `npm run build` en `backend/` (`nest build`).
   - *Resultado:* **Aprobado.** Compilación limpia sin errores de tipado; artefacto `dist/main.js` generado.
6. **Compilación de frontend (TypeScript + Vite):**
   - *Comando:* `npm run build` en `frontend/` (`tsc -b && vite build`).
   - *Resultado:* **Aprobado.** Compilación exitosa en 1.56 s (698 módulos transformados sin errores de tipos).
7. **Pruebas de humo transaccionales en MySQL:**
   - *Comando:* `source database/tests/003_pruebas_humo.sql;` en MySQL 8.0 local.
   - *Resultado:* **Aprobado.** 6 bloques completados exitosamente (compras perecibles, despacho FEFO consumiendo lotes ordenados, bloqueo de ventas vencidas, cálculo automático de pérdida en mermas, sesión de conteo físico con cálculo de IRA al 100% y rollback atómico final).
8. **Ejecución de Casos de Prueba Funcionales (CP-01 a CP-11):**
   - *Comando:* Peticiones HTTP autenticadas vía script REST contra la API en `http://localhost:3000/api`.
   - *Resultado en Post-test:* **10 casos Aprobados** (CP-01 a CP-08, CP-10, CP-11) y **1 caso Fallido** (CP-09 por HTTP 500 por conflicto de collations).
   - *Re-ejecución tras corrección (21/11/2026):* **11 de 11 casos Aprobados (100.00%)**. CP-09 superado con código HTTP 200 OK listando 18 lotes por vencer.
9. **Consultas de auditoría diaria y soporte CRS en MySQL 8.0:**
   - *Comando:* Consulta SQL con CTE recursivo y variables `@fecha_desde` y `@fecha_hasta` en MySQL local.
   - *Resultado:* **Aprobado.** Sintaxis verificada y compatible.
10. **Hechos de Git y puesta en marcha confirmados:**
    - Según confirmó oficialmente el equipo, el desarrollo comenzó a fines de julio de 2026 sin control de versiones; el primer commit formal es del 10/11/2026.
    - Sistema instalado y capacitación realizada el 03/10/2026. La marcha blanca declarada en el cronograma (18/09 al 03/10/2026) no se ejecutó con el sistema instalado; el soporte durante el post-test fue presencial e inmediato. Indicador renombrado formalmente como **CPM (capacitación y puesta en marcha)**.

### 5.2. Lo que Quedó No Ejecutado (Límites de la Verificación)

1. **Confirmación del excedente en 4 ítems del Anexo 09 (+7 und):** `no ejecutado` (pendiente de confirmación por la tienda sobre posibles compras entre el 20/09 y el 03/10).
2. **Aplicación de corrección RF06 en la computadora física de la tienda:** `no ejecutado` (la migración `002` fue ejecutada y verificada en la base de datos local de desarrollo el 21/11/2026; la aplicación en la tienda la realizará el equipo según la guía entregada en `_verificacion/aplicar_correccion_rf06_en_tienda.md`).
3. **Pruebas automáticas de interfaz/componentes frontend:** `no ejecutado` (no existen librerías de pruebas como Vitest, Cypress o Playwright configuradas en `frontend/package.json`).
4. **Manipulación o conexión directa a la base de datos de producción en tienda:** `no ejecutado` (las operaciones se ejecutaron de manera estricta y exclusiva en la base de datos local de desarrollo `tienda_minimarket`, protegiendo el equipo de la tienda).
5. **Confirmación y etiquetado en Git:** `no ejecutado` (en observancia de la regla de gobernanza que prohíbe al asistente generar commits o tags, los comandos fueron redactados en el documento 10 para ejecución por el equipo).
