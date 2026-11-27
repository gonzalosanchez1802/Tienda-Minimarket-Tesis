# 02. Requisitos Funcionales y No Funcionales del Sistema

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 12 de noviembre de 2026  
**Referencia del proyecto de tesis:** Requisitos funcionales esperados RF01–RF08 (Anexo 06 de `Proyecto de Tesis - Resultados v2.pdf`)  
**Fuente:** Inspección directa de rutas, controladores, servicios, páginas y triggers del repositorio, contrastada con la ejecución real de los casos de prueba CP-01 a CP-11 documentada en `09_pruebas_y_calidad.md`  

---

## 1. Matriz de Requisitos Funcionales

La siguiente matriz detalla cada requisito funcional identificado en el software, su correspondencia con la lista de cotejo de la tesis y su estado resultante tras la ejecución de pruebas:

| ID | Nombre | Descripción (Interacción del usuario y respuesta del sistema) | Módulo | Rutas / Endpoints | Archivos de implementación | Estado | Observaciones y Evidencia de Prueba |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **RF01** | Gestión del catálogo de productos y categorías | El Administrador registra, edita, filtra por estado y da de baja lógica productos asignando nombre, código de barras, categoría, costo de compra, costo de estudio, precio de venta, stock mínimo y condición de perecible. | Productos / Categorías | `GET, POST, PUT, DELETE api/productos`<br>`GET, POST, PUT, DELETE api/categorias` | `backend/src/productos/`<br>`backend/src/categorias/`<br>`frontend/src/pages/ProductosPage.tsx`<br>`frontend/src/components/productos/ProductoFormModal.tsx` | **Implementado** | CP-01 Aprobado (HTTP 201). Soporta baja lógica (`activo = false`). Formulario incluye selector dinámico de categoría y switch `es_perecible`. |
| **RF02** | Registro de entradas de mercadería por lote (Compras) | El Administrador selecciona un proveedor, añade productos a la orden de compra indicando cantidad y costo unitario. Si el producto es perecible (`es_perecible = 1`), el sistema exige obligatoriamente la fecha de caducidad. Al confirmar, se actualiza el stock, se crea el lote y se genera el movimiento en el kardex. | Compras / Lotes | `GET, POST api/compras`<br>`GET api/compras/:id`<br>`GET api/lotes` | `backend/src/compras/compras.service.ts`<br>`frontend/src/pages/ComprasPage.tsx`<br>`frontend/src/components/compras/CarritoCompra.tsx`<br>`database/migrations/001_estudio.sql` (`trg_after_insert_detalle_compra`) | **Implementado** | CP-02 Aprobado (rechazo por fecha vencida) y CP-03 Aprobado (HTTP 201 y lote creado). Ejecución transaccional con `QueryRunner` y trigger MySQL. |
| **RF03** | Registro de salidas (Ventas POS) con descuento automático | El Cajero o Administrador busca productos por nombre o digitación de código interno (1 a 200), arma el carrito y procesa la venta. El sistema descuenta stock inmediatamente; en productos perecibles aplica algoritmo FEFO consumiendo primero lotes vigentes más próximos a caducar. Si no hay stock o está vencido, bloquea la venta. | Ventas / POS | `GET, POST api/ventas`<br>`GET api/ventas/:id` | `backend/src/ventas/ventas.service.ts`<br>`frontend/src/pages/VentasPage.tsx`<br>`frontend/src/components/pos/BuscadorProducto.tsx`<br>`frontend/src/components/pos/CarritoVenta.tsx`<br>`database/migrations/001_estudio.sql` (`trg_after_insert_detalle_venta`) | **Implementado** | CP-04 Aprobado (bloqueo por stock insuficiente) y CP-05 Aprobado (HTTP 201 y consumo FEFO verificado entre dos lotes). Bloqueo estricto por trigger MySQL. |
| **RF04** | Consulta de stock en tiempo real y búsqueda por código interno o nombre | El usuario consulta el catálogo en pantalla digitando el nombre o el código interno del producto (números 1 a 200, correspondientes a los ítems del censo). El sistema retorna existencias actuales, precio y categoría. El POS impide añadir cantidades mayores al stock vigente. | Productos / POS | `GET api/productos`<br>`GET api/productos/codigo-barras/:codigo` | `backend/src/productos/productos.controller.ts`<br>`frontend/src/components/pos/BuscadorProducto.tsx`<br>`frontend/src/pages/ProductosPage.tsx` | **Implementado** | CP-06 Aprobado (HTTP 200 vía API `GET /api/productos/codigo-barras/1`). Búsqueda directa por teclado sin requerir hardware lector. |
| **RF05** | Registro de verificación física (Conteo de inventario y cálculo de IRA) | El Administrador abre una sesión de conteo (Completo o Parcial por categoría), congelando el stock lógico a la fecha de corte. Registra el conteo físico ítem por ítem. El sistema calcula en tiempo real diferencias (faltantes/sobrantes), marcas de exactitud y, al cerrar, calcula el indicador $IRA$. | Conteos (Auditoría) | `GET, POST api/conteos/abrir`<br>`PUT api/conteos/:id/cantidades`<br>`POST api/conteos/:id/cerrar` | `backend/src/conteos/conteos.service.ts`<br>`frontend/src/pages/ConteosPage.tsx`<br>`database/migrations/001_estudio.sql` (`sp_abrir_conteo`, `sp_cerrar_conteo`, `detalle_conteos`) | **Implementado** | CP-07 Aprobado (apertura de conteo) y CP-08 Aprobado (registro de cantidades físicas y cálculo automático de IRA = 50.0% con discrepancia). |
| **RF06** | Generación de alertas de vencimiento por semáforo | El sistema evalúa diariamente los lotes con stock. Clasifica los lotes en tres estados: `Vencido` (fecha < hoy), `Por vencer` (días restantes $\le$ umbral) y `Vigente`. El usuario visualiza un semáforo de colores en pantalla y KPIs de alerta. | Lotes / Alertas | `GET api/lotes/alertas`<br>`GET api/lotes/alertas/resumen`<br>`PUT api/lotes/configuracion/umbral` | `backend/src/lotes/lotes.service.ts`<br>`frontend/src/pages/VencimientosPage.tsx`<br>`frontend/src/pages/DashboardPage.tsx`<br>`database/migrations/002_fix_rf06_collation_v_lotes_estado.sql` | **Implementado (corregido el 21/11/2026, verificado con CP-09)** | *Nota histórica:* Durante el post-test figuraba como **Parcial** por error HTTP 500 (`Illegal mix of collations`). Corregido el 21/11/2026 mediante migración 002. CP-09 re-ejecutado: Aprobado (HTTP 200, 18 lotes por vencer listados con días restantes y semáforo visual). |
| **RF07** | Registro de retiro/merma de caducados y valorización de pérdidas | El Administrador registra la baja física de productos expirados o deteriorados seleccionando el lote afectado. El sistema descuenta el lote y el stock general, calcula la pérdida económica con `costo_estudio` y deja constancia en el kardex. | Mermas | `GET, POST api/mermas` | `backend/src/mermas/mermas.service.ts`<br>`frontend/src/components/mermas/RegistrarMermaModal.tsx`<br>`frontend/src/pages/VencimientosPage.tsx`<br>`database/migrations/001_estudio.sql` (`trg_before_insert_merma`, `trg_after_insert_merma`) | **Implementado** | CP-10 Aprobado (HTTP 201). Merma valorizada en S/ 20.00 sobre lote caducado, descuento automático en stock y lote. Alimenta el numerador del IPP. |
| **RF08** | Emisión de reportes analíticos de inventario, kardex y pérdidas | El Administrador consulta reportes en pantalla y exporta a Excel: inventario valorizado (global y por categoría), kardex cronológico con usuario/lote, y resumen analítico de indicadores de tesis ($IRA, IPP, CRS$). | Reportes / Kardex | `GET api/reportes/inventario-valorizado`<br>`GET api/reportes/indicadores`<br>`GET api/reportes/operaciones-diarias`<br>`GET api/kardex` | `backend/src/reportes/reportes.service.ts`<br>`backend/src/kardex/kardex.service.ts`<br>`frontend/src/pages/ReportesPage.tsx`<br>`frontend/src/pages/KardexPage.tsx`<br>`frontend/src/utils/exportarExcel.ts` | **Implementado** | CP-11 Aprobado (HTTP 200 en endpoints analíticos). Exportación frontend operativa a `.xlsx` mediante librería `XLSX` (SheetJS). |
| **RF09** | Gestión de usuarios y perfiles de acceso (Soporte) | El Administrador crea, actualiza datos, cambia contraseña y desactiva cuentas de usuarios, asignando perfil de Administrador o Cajero. | Usuarios | `GET, POST, PUT, DELETE api/usuarios` | `backend/src/usuarios/usuarios.service.ts`<br>`frontend/src/pages/UsuariosPage.tsx`<br>`frontend/src/components/usuarios/UsuarioFormModal.tsx` | **Implementado** | Cifrado con bcrypt y autenticación JWT operativa. |
| **RF10** | Gestión de proveedores (Soporte) | Registro y mantenimiento de datos comerciales de proveedores (RUC/DNI, teléfono, dirección). | Proveedores | `GET, POST, PUT, DELETE api/proveedores` | `backend/src/proveedores/proveedores.service.ts`<br>`frontend/src/pages/ProveedoresPage.tsx`<br>`frontend/src/components/proveedores/ProveedorFormModal.tsx` | **Implementado** | Catálogo disponible para asociar compras. |

---

## 2. Requisitos No Funcionales (RNF) Evidenciables

| ID | Categoría | Requisito No Funcional | Evidencia en el Código Fuente |
| :---: | :--- | :--- | :--- |
| **RNF01** | **Seguridad** | Autenticación stateless basada en tokens JWT con expiración configurable (8 horas) y almacenamiento local protegido. | `backend/src/auth/strategies/jwt.strategy.ts`, `frontend/src/services/axiosClient.ts` |
| **RNF02** | **Criptografía** | Almacenamiento seguro de credenciales con hashing unidireccional bcrypt con 10 rondas de salteo. | `backend/src/usuarios/usuarios.service.ts`, `backend/src/auth/auth.service.ts` |
| **RNF03** | **Integridad Transaccional** | Atomicidad y consistencia (ACID) en operaciones de compras y ventas compuestas mediante `QueryRunner` de TypeORM y triggers de MySQL. | `backend/src/compras/compras.service.ts`, `backend/src/ventas/ventas.service.ts` |
| **RNF04** | **Validación de Entradas** | Rechazo automático de cargas útiles no permitidas (`whitelist: true`, `forbidNonWhitelisted: true`) y validación estricta de formatos con class-validator. | `backend/src/main.ts`, DTOs en `backend/src/*/dto/` |
| **RNF05** | **Zona Horaria y Consistencia** | Registro y cálculo de fechas en zona horaria peruana (UTC-5 / Lima) tanto en conexión TypeORM como en funciones de BD (`fn_hoy_lima()`). | `backend/src/app.module.ts:52`, `database/migrations/001_estudio.sql:29` |
| **RNF06** | **Rendimiento y Usabilidad** | Interfaz SPA ultrarrápida compilada con Vite, renderizado condicional optimizado y compatibilidad con modo claro/oscuro. | `frontend/vite.config.ts`, `frontend/src/context/ThemeContext.tsx` |
| **RNF07** | **Compatibilidad de Entrada y Mostrador** | Compatibilidad nativa con periféricos de mostrador: teclado para captura rápida de código interno (1 a 200) y generador de tickets para impresoras térmicas (58/80 mm). | `frontend/src/utils/generarTicketVenta.ts`, `frontend/src/components/pos/BuscadorProducto.tsx` |
| **RNF08** | **Interoperabilidad y Portabilidad** | Capacidad de exportación de todos los reportes analíticos a formato abierto estándar Microsoft Excel (`.xlsx`) sin dependencia de servicios externos. | `frontend/src/utils/exportarExcel.ts` con librería `xlsx` |

---

## 3. Cálculo del Indicador CRF (Cumplimiento de Requisitos Funcionales)

El indicador **CRF** mide la proporción de requisitos funcionales que se encuentran completamente operativos y comprobables en el software, sirviendo como criterio de validez de la variable independiente ($X$).

### 3.1. Fórmula Oficial (según Proyecto de Tesis UPN 2026):
$$\text{CRF} = \left( \frac{\text{Requisitos Funcionales Cumplidos}}{\text{Total de Requisitos Funcionales evaluados}} \right) \times 100$$

> [!NOTE]
> De acuerdo con la metodología del Anexo 06 de la tesis, el cálculo del CRF es **estricto** (cada requisito se computa como cumplido $= 1$ únicamente si está plenamente implementado y verificado empíricamente; un requisito parcial computa como $0$). No se aplica ponderación intermedia.

### 3.2. Mediciones del Indicador CRF (Metodología y Temporalidad)

Para garantizar la honestidad metodológica y temporal de la investigación, se presentan dos mediciones independientes y claramente diferenciadas:

#### (1) Medición Oficial durante el Post-test (Sistema tal como operó en tienda):
- **Periodo de medición:** 04/10/2026 al 04/11/2026.
- **Requisitos cumplidos:** 7 de 8 requisitos nucleares (RF01, RF02, RF03, RF04, RF05, RF07, RF08).
- **Requisito en estado Parcial:** RF06 (CP-09 fallido con HTTP 500 por conflicto de collations en vista `v_lotes_estado`).
- **Cálculo estricto:**
  $$\text{CRF}_{\text{post-test}} = \left( \frac{7}{8} \right) \times 100 = 87.50\%$$
- **Evaluación frente al umbral:** Se situó por debajo del umbral mínimo del 90.0% fijado en el Anexo 06 de la tesis. Este es el valor que describe rigurosamente la operatividad del sistema durante el experimento en campo.

#### (2) Re-verificación Posterior a la Corrección (Evidencia de Calidad Técnica):
- **Fecha de corrección y verificación:** 21 de noviembre de 2026.
- **Intervención:** Aplicación de la migración `002_fix_rf06_collation_v_lotes_estado.sql` en base local, asignando intercalación explícita `utf8mb4_unicode_ci` a la columna `estado`.
- **Re-ejecución empírica:** CP-09 superado con código HTTP 200 OK (18 lotes por vencer listados con sus días restantes).
- **Requisitos cumplidos tras corrección:** 8 de 8 requisitos nucleares (100.0%).
- **Cálculo estricto post-corrección:**
  $$\text{CRF}_{\text{post-corrección}} = \left( \frac{8}{8} \right) \times 100 = 100.00\%$$
- **Interpretación metodológica:** Esta medición demuestra que el software alcanzó el 100% de cumplimiento funcional tras la subsanación técnica; se reporta como evidencia de la corrección y robustez del sistema, sin alterar retroactivamente el resultado del post-test.

### 3.3. Evaluación del Catálogo Total del Sistema (RF01 – RF10, Dato Complementario):
Como información técnica complementaria que abarca los módulos de soporte administrativo:
- **Durante el post-test:** 9 de 10 requisitos implementados ($\text{CRF}_{\text{global, post-test}} = 90.00\%$).
- **Tras la corrección (21/11/2026):** 10 de 10 requisitos implementados ($\text{CRF}_{\text{global, post-corrección}} = 100.00\%$).

### 3.4. Conclusión del Criterio de Implementación Efectiva:
El sistema operó durante el post-test con un **$87.50\%$** de CRF en sus requisitos nucleares (7 de 8), reflejando que la alerta visual de vencimientos no estaba corregido ni verificado durante el post-test (pendiente A5). Con la corrección efectuada el 21/11/2026, el sistema alcanza un **$100.00\%$** (8 de 8), verificando su plena operatividad técnica para futuras etapas.
