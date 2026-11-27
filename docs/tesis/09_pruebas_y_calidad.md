# 09. Pruebas y Calidad de Software

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 12 de noviembre de 2026  
**Entorno de ejecución:** Node.js v22.16.0, Jest 30.0.0, Vite 8.2.0, MySQL 8.0.40  
**Fuente:** Ejecución directa de pruebas en consola local y análisis estático de configuración  

---

## 1. Pruebas Automatizadas Existentes

Al auditar los directorios del repositorio, se identifican las siguientes pruebas automatizadas y scripts de verificación:

| Nivel de Prueba | Framework / Herramienta | Ubicación en el Repositorio | Cantidad de Casos | Comando de Ejecución |
| :--- | :--- | :--- | :---: | :--- |
| **Backend - Unitarias** | Jest `^30.0.0` / ts-jest | `backend/src/app.controller.spec.ts` | 1 prueba | `npm test` (en `backend/`) |
| **Backend - Integración / e2e** | Supertest `^7.0.0` / Jest | `backend/test/app.e2e-spec.ts` | 1 prueba | `npm run test:e2e` (en `backend/`) |
| **Base de Datos - SQL Humo** | MySQL Script Transaccional | `database/tests/003_pruebas_humo.sql` | 6 bloques de prueba | `mysql -u root -p < database/tests/003_pruebas_humo.sql` |
| **Frontend - Componentes / UI** | `NO ENCONTRADO` | `NO ENCONTRADO` | 0 pruebas | No existen dependencias de Vitest, Jest ni Cypress en `frontend/package.json` |

---

## 2. Resultados de Ejecución Real en el Entorno Local

De acuerdo con las reglas de verificación del proyecto, se ejecutaron las herramientas de compilación y pruebas automatizadas en el entorno local de desarrollo:

### 2.1. Pruebas Unitarias de Backend (`npm test`)
```text
> backend@0.0.1 test
> jest

PASS src/app.controller.spec.ts
  AppController
    root
      √ should return "Hello World!" (14 ms)

Test Suites: 1 passed, 1 total
Tests:       1 passed, 1 total
Snapshots:   0 total
Time:        5.422 s
Ran all test suites.
Resultado: APROBADO (Exit code 0)
```

### 2.2. Compilación del Backend (`npm run build`)
```text
> backend@0.0.1 build
> nest build

Resultado: APROBADO (Compilación limpia sin errores de tipado, dist/ generado exitosamente)
```

### 2.3. Pruebas End-to-End de Backend (`npm run test:e2e`)
```text
> backend@0.0.1 test:e2e
> jest --config ./test/jest-e2e.json

FAIL test/app.e2e-spec.ts (18.532 s)
  AppController (e2e)
    × / (GET) (2642 ms)

  ● AppController (e2e) › / (GET)
    expected 200 "OK", got 404 "Not Found"
      20 |     return request(app.getHttpServer())
      21 |       .get('/')
    > 22 |       .expect(200)
      23 |       .expect('Hello World!');

Test Suites: 1 failed, 1 total
Tests:       1 failed, 1 total
Snapshots:   0 total
Time:        19.849 s
Resultado: FALLIDO (Exit code 1)
```
**Análisis técnico del fallo:** El archivo `test/app.e2e-spec.ts` corresponde a la plantilla base de NestJS que prueba la ruta raíz `GET /` esperando `'Hello World!'`. Sin embargo, en `backend/src/app.module.ts`, el módulo no registra `AppController` ni `AppService` en su declaración, sino que está configurado exclusivamente con los módulos funcionales del negocio (`HealthModule`, `ProductosModule`, etc.). En consecuencia, NestJS responde `404 Not Found`.

### 2.4. Compilación del Frontend (`npm run build`)
```text
> frontend@0.0.0 build
> tsc -b && vite build

vite v8.2.0 building client environment for production...
transforming...✓ 698 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                     0.45 kB │ gzip:   0.29 kB
dist/assets/index-7d1893nQ.css     32.42 kB │ gzip:   6.00 kB
dist/assets/index-PVAAU5ok.js   1,135.03 kB │ gzip: 332.07 kB
✓ built in 5.73s
Resultado: APROBADO (Exit code 0)
```

---

## 3. Catálogo de Casos de Prueba Funcionales y Resultados de Ejecución

Para garantizar la cobertura empírica y respaldar la lista de cotejo del indicador **CRF** (Anexo 06 de la tesis), se definieron 11 casos de prueba funcional ejecutados contra la base de datos local con el catálogo definitivo de 200 productos cargado (2,638 unidades y S/ 8,919.84 a costo según Anexo N°09):

### 3.1. Especificación de Casos de Prueba (CP-01 a CP-11)

| ID Caso | Requisito | Precondición | Pasos de Ejecución | Resultado Esperado |
| :---: | :---: | :--- | :--- | :--- |
| **CP-01** | **RF01** | Usuario autenticado con rol Administrador en `/productos`. | 1. Clic en "Nuevo Producto".<br>2. Ingresar nombre "Leche Evaporada Gloria 400g CP01", categoría "Lácteos", costo compra 3.50, precio venta 4.20, stock mínimo 5.<br>3. Activar switch "Es perecible".<br>4. Guardar. | El producto aparece en la tabla de productos con estado Activo, categoría Lácteos y marca de perecible habilitada. |
| **CP-02** | **RF02** | Producto perecible existente. Proveedor activo. Administrador en `/compras`. | 1. Seleccionar proveedor.<br>2. Buscar producto perecible.<br>3. Ingresar cantidad 10 y fecha de vencimiento menor a hoy.<br>4. Intentar guardar. | El sistema rechaza la transacción con mensaje de error: "Error: la fecha de caducidad indicada ya venció." |
| **CP-03** | **RF02** | Producto perecible existente. Administrador en `/compras`. | 1. Seleccionar proveedor.<br>2. Buscar producto perecible.<br>3. Ingresar cantidad 15, costo 3.50 y fecha de caducidad 30 días en el futuro.<br>4. Confirmar compra. | La compra se registra exitosamente; el stock del producto incrementa en 15; se crea un nuevo lote en tabla `lotes` con 15 unidades disponibles y fecha asignada; se genera movimiento de Entrada en kardex. |
| **CP-04** | **RF03** | Producto con stock actual = 2. Cajero en `/ventas`. | 1. Buscar producto por nombre o digitar código interno (1 a 200).<br>2. Intentar ingresar cantidad = 5 en el carrito.<br>3. Presionar "Cobrar". | El sistema bloquea la venta e indica que el stock es insuficiente (valida tanto en interfaz como vía trigger MySQL `trg_after_insert_detalle_venta`). |
| **CP-05** | **RF03** | Producto perecible con 2 lotes vigentes: Lote A (5 und, vence en 5 días) y Lote B (10 und, vence en 20 días). Cajero en `/ventas`. | 1. Agregar 7 unidades del producto al carrito.<br>2. Confirmar venta. | La venta se procesa; el stock general disminuye a 8; el Lote A agota sus 5 unidades (0 disponibles); el Lote B descuenta 2 unidades (8 disponibles), respetando estrictamente el principio FEFO. |
| **CP-06** | **RF04** | Catálogo cargado (código interno 1 a 200). Usuario autenticado. | 1. En el buscador del POS (o mediante endpoint API `GET /api/productos/codigo-barras/:codigo`), digitar el código interno "1" de producto existente. | El producto se localiza de inmediato por su código interno ("1", Arroz Costeño extra 1 kg), retornando su ficha completa con precio unitario y verificación de stock vigente. |
| **CP-07** | **RF05** | No existen conteos abiertos. Administrador en `/conteos`. | 1. Clic en "Nuevo Conteo".<br>2. Seleccionar tipo "Completo" o "Parcial".<br>3. Confirmar apertura. | Se crea la sesión de conteo; se congela el stock lógico de todos los productos de la categoría a la fecha y hora de corte; la tabla muestra la planilla lista para captura física. |
| **CP-08** | **RF05** | Conteo abierto con productos auditados. Administrador en planilla. | 1. Ingresar cantidades físicas (un producto exacto y uno con discrepancia).<br>2. Guardar cantidades.<br>3. Presionar "Cerrar Conteo". | El conteo cambia a estado "Cerrado"; el sistema calcula automáticamente ítems auditados, exactos y el porcentaje de exactitud de registro de inventario ($IRA$). |
| **CP-09** | **RF06** | Lote perecible con fecha de caducidad dentro de 15 días. Administrador en `/vencimientos`. | 1. Acceder a `/vencimientos`.<br>2. Filtrar por estado "Por vencer". | El lote aparece listado con indicación de días restantes y alerta visual en el Dashboard. |
| **CP-10** | **RF07** | Lote perecible caducado (fecha < hoy) con unidades disponibles. Administrador en `/vencimientos`. | 1. Clic en "Retirar / Merma".<br>2. Seleccionar motivo "Caducidad", ingresar cantidad y confirmar. | El lote queda con 0 unidades disponibles; el stock disminuye; se genera registro en tabla `mermas` valorizando la pérdida y movimiento en kardex tipo Merma. |
| **CP-11** | **RF08** | Mermas registradas e inventario con existencias. Administrador en `/reportes`. | 1. Acceder a `/reportes`.<br>2. Consultar inventario valorizado e indicadores.<br>3. Exportar datos a Excel. | El sistema genera el reporte de inventario valorizado y pérdidas acumuladas por caducidad; exportación `.xlsx` estructurada mediante SheetJS. |

### 3.2. Tabla de Resultados de Ejecución Real

A continuación se registra la evidencia empírica de la ejecución de los casos contra la API del backend en `http://localhost:3000` y la base de datos local `tienda_minimarket`, desglosando las pruebas originales del 12/11/2026 y la re-ejecución puntual de CP-09 el 21/11/2026:

| Caso | RF | Fecha | Método | Resultado | Evidencia Real Obtenida | Ejecutor |
| :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **CP-01** | RF01 | 12/11/2026 | API (`POST /api/productos`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 201 Created. `id_producto=201`, `nombre='Leche Evaporada Gloria 400g CP01'`, `es_perecible=true`, `activo=1`. | Asistente / Entorno Local |
| **CP-02** | RF02 | 12/11/2026 | API (`POST /api/compras`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 400 Bad Request. Rechazo por trigger MySQL: `"message":"Error: la fecha de caducidad indicada ya venció."`. Transacción abortada. | Asistente / Entorno Local |
| **CP-03** | RF02 | 12/11/2026 | API (`POST /api/compras`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 201 Created. Compra registrada exitosamente, stock incrementado en 15, lote creado en tabla `lotes` con fecha futura (30 días). | Asistente / Entorno Local |
| **CP-04** | RF03 | 12/11/2026 | API (`POST /api/ventas`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 400 Bad Request. Bloqueo de venta por trigger `trg_after_insert_detalle_venta`: `"message":"Error: Stock insuficiente para realizar esta venta."`. | Asistente / Entorno Local |
| **CP-05** | RF03 | 12/11/2026 | API (`POST /api/ventas`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 201 Created. Venta de 7 unidades procesada: 5 und consumidas del Lote A (vencimiento a 5 días, agotado) y 2 und del Lote B (vencimiento a 20 días, saldo 8) respetando regla FEFO. | Asistente / Entorno Local |
| **CP-06** | RF04 | 12/11/2026 | API (`GET /api/productos/codigo-barras/1`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 200 OK. Consulta por código interno "1": `id_producto=1`, `codigo_barras='1'`, `nombre='Arroz Costeño extra 1 kg'`, `stock_actual=16.00`, `stock_minimo=5.00`, `precio_venta=4.50`. Búsqueda directa por teclado sin requerir hardware lector. | Asistente / Entorno Local |
| **CP-07** | RF05 | 12/11/2026 | API (`POST /api/conteos/abrir`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 201 Created. `id_conteo=1`, `estado='Abierto'`, `tipo='Parcial'`, congelamiento automático de stock lógico en `detalle_conteos`. | Asistente / Entorno Local |
| **CP-08** | RF05 | 12/11/2026 | API (`POST /api/conteos/:id/cerrar`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 201 Created tras `PUT /api/conteos/1/cantidades`. `items_auditados=2`, `items_exactos=1`, cálculo automático `ira_porcentaje=50%`. | Asistente / Entorno Local |
| **CP-09 (Historial)** | RF06 | 12/11/2026 | API (`GET /api/lotes/alertas?estado=Por vencer`) | **Fallido** | HTTP 500 Internal Server Error. Error MySQL en TypeORM: `QueryFailedError: Illegal mix of collations (utf8mb4_0900_ai_ci,COERCIBLE) and (utf8mb4_unicode_ci,COERCIBLE) for operation '='` al consultar la vista `v_lotes_estado`. Historial del 12/11/2026. | Asistente / Entorno Local |
| **CP-09 (Re-ejecución)** | RF06 | 21/11/2026 | API (`GET /api/lotes/alertas?estado=Por vencer`) e interfaz `/vencimientos` | **Aprobado** (re-ejecutado el 21/11/2026) | HTTP 200 OK. Tras aplicar migración `002_fix_rf06_collation_v_lotes_estado.sql`, la consulta retorna exitosamente 18 lotes por vencer con indicación de días restantes (`dias_restantes`) y estado `Por vencer`. Interfaz gráfica `/vencimientos` carga sin errores de red. | Asistente / Entorno Local |
| **CP-10** | RF07 | 12/11/2026 | API (`POST /api/mermas`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 201 Created. Merma registrada `id_merma=1`, `cantidad=4.00`, valorizada en S/ 20.00 (`costo_unitario=5.00`). Lote y stock descontados a 0. | Asistente / Entorno Local |
| **CP-11** | RF08 | 12/11/2026 | API (`GET /api/reportes/inventario-valorizado`) | **Aprobado** (resultado del 12/11/2026, sin re-ejecución) | HTTP 200 OK en inventario valorizado e indicadores de gestión. Exportación a Excel funcional en frontend mediante librería `XLSX` (SheetJS). | Asistente / Entorno Local |

### 3.3. Balance de la Ejecución de Pruebas y Trazabilidad del Indicador CRF

Para preservar la trazabilidad científica de la tesis, se presentan dos balances diferenciados:

#### (1) Balance durante el Post-test (Historial del 12/11/2026):
* **Casos Aprobados:** 10 de 11 casos ($90.91\%$).
* **Casos Fallidos:** 1 de 11 casos (CP-09, correspondiente a RF06, debido a error HTTP 500 por conflicto de collations en base de datos).
* **Casos Pendientes:** 0 casos.
* **CRF Nuclear de la Tesis:** **87.50% (7 de 8)**. Describe formalmente el estado del software durante el post-test.

#### (2) Balance de Re-verificación Técnica tras la Corrección (21/11/2026):
* **Caso Re-ejecutado:** CP-09 superado con éxito (**Aprobado**, HTTP 200 OK tras migración 002 el 21/11/2026).
* **Casos CP-01 a CP-08, CP-10 y CP-11:** Aprobados (resultados del 12/11/2026, sin re-ejecución el 21/11/2026 para preservar intacto el catálogo limpio de 200 productos en base local).
* **Casos Fallidos:** 0 casos.
* **CRF Nuclear Re-verificado:** **100.00% (8 de 8)**. Certifica la efectividad de la corrección técnica posterior, sin alterar los resultados empíricos del post-test.

---

## 4. Herramientas de Calidad de Código Configuradas

- **ESLint:** Configurado en `backend/eslint.config.mjs` (ESLint 9 con reglas para TypeScript y Prettier) y en `frontend/eslint.config.js` (ESLint 10 con reglas de React Hooks y React Refresh).
- **Prettier:** Configurado en `backend/.prettierrc` para garantizar formato homogéneo de indentación (2 espacios), comillas simples y punto y coma.
- **Tipado Estricto (TypeScript):** Habilitado en `tsconfig.json` con comprobación de tipos rigurosa para evitar punteros nulos y accesos a propiedades indefinidas.
- **Integración Continua (CI/CD):** `NO ENCONTRADO`. No se identificaron configuraciones de integración continua automatizada en el repositorio.
