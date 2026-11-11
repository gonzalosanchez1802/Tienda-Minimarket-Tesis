INFORME DE TRANSFERENCIA DE CONTEXTO TÉCNICO

Sistema Tienda Minimarket y su adaptación a la tesis
Repositorio: Tienda-Minimarket-Tesis · Fecha: 10 de noviembre de 2026

Leyenda de verificación

[V] verificado en un archivo real (código, dumps, scripts o PDF de tesis).
[T] declarado en la tesis. No es verificable en el código.
[P] propuesta o decisión de diseño aún no ejecutada o no confirmada.
[?] no verificado.

Fuentes usadas: G12-Proyecto_de_Tesis.pdf (última versión, 69 páginas); src-backend.zip y src-frontend.zip (solo carpetas src/); 11 dumps por tabla; Dump20261105.sql (con triggers); los 4 scripts generados. Yo no vi el repositorio de GitHub, solo esos zips, así que el repositorio puede diferir.

1. Descripción general del proyecto

Negocio [T]. Minimarket de Collique, Lima, con unos seis años de funcionamiento. Lo atiende una sola persona, la propietaria. El inventario se lleva en cuaderno y a veces de memoria. El catálogo activo tiene unos 200 ítems (abarrotes, snacks, bebidas, lácteos y limpieza). El nombre comercial aparece solo en los anexos; el texto principal lo reserva.

Problemática [T]:

Registros inexactos entre el cuaderno y el stock físico.
Faltantes de productos de alta rotación.
Vencimiento de perecibles sin alertas.
Compras innecesarias.

Sistema: aplicación web de gestión de inventario con compras, ventas y stock. Es el estímulo (X) de la tesis.

Tesis [V]:

Título: «Implementación de un Sistema Web para el mejoramiento de la Gestión de Inventario de un Minimarket en Collique, Lima - 2026».
Universidad y carrera: UPN, Ingeniería de Sistemas Computacionales.
Autores: William Piero Felipa Juarez, Gustavo Alexander Cardenas Peralta y Gonzalo Gerardo Sanchez Marroquin.
Asesor: Ing. Christian David Pizarro Moncada.
Diseño: enfoque cuantitativo, tipo aplicada, nivel explicativo, pre-experimental pretest-postest con un solo grupo (G → O₁ → X → O₂).
Variable independiente: implementación del sistema web.
Variable dependiente: gestión de inventario, con tres indicadores: IRA, TPP e IPP.

Hipótesis [V, Tabla 5]:

H₁ general: el sistema web mejora la gestión de inventario.
H₁a: IRA₂ > IRA₁.
H₁b: TPP₂ < TPP₁.
H₁c: IPP₂ < IPP₁.

La relación con el software es directa: el sistema debe permitir que el post-test mida IRA, TPP, IPP, CRF y CRS, y debe cumplir los requisitos RF01–RF08.

2. Tecnologías y arquitectura

Backend [V]:

NestJS (TypeScript) con TypeORM sobre MySQL.
@nestjs/config con validación Joi del entorno. Variables: PORT (3000 por defecto), NODE_ENV, DB_HOST, DB_PORT (3306 por defecto), DB_USERNAME, DB_PASSWORD, DB_DATABASE, JWT_SECRET, JWT_EXPIRES_IN (8h por defecto).
Passport JWT, bcrypt, class-validator y class-transformer.
ValidationPipe con whitelist: true y CORS habilitado.
TypeORM con autoLoadEntities: true y synchronize: false.
Rutas con prefijo api/... definido en cada controlador.
Módulos: auth, compras, health, productos, proveedores, usuarios, ventas.
Cada módulo tiene controlador, servicio, módulo, DTOs y entidades.

Frontend [V]:

React + TypeScript + Vite, con react-router-dom.
axios: axiosClient usa VITE_API_URL (por defecto http://localhost:3000). El token va en localStorage['access_token'] y un interceptor maneja el 401.
sonner (notificaciones), recharts (gráficos) y xlsx (exportación a Excel).
Context API: AuthContext y ThemeContext, con hooks useAuth y useTheme.
Servicios y tipos por módulo.
Utilidades: exportarExcel.ts y generarTicketVenta.ts.
Clases utilitarias estilo Tailwind con variantes dark: [?: confirmar en el repositorio].

Base de datos [V]:

MySQL 8.0.40 (Windows, localhost). Base tienda_minimarket, InnoDB, utf8mb4_0900_ai_ci.
Dump del 2026-11-05 18:20.
Las fechas se guardan en UTC (TIMESTAMP).
El stock lo mantienen triggers de MySQL, no el código de la aplicación.

Autenticación [V]:

Login JWT y guards JwtAuthGuard y RolesGuard con decorador @Roles.
Roles: 1 = Administrador, 2 = Cajero.
Contraseñas con hash bcrypt ($2b$10$…).

Lo que no está en los zips [V]: package.json, .env, tsconfig, README, migraciones ni pruebas propias (solo el spec por defecto). Las versiones de las dependencias son desconocidas.

Residuos detectados: el backend contiene app.module.zip, auth.zip y usuarios.zip dentro de src/.

3. Funcionalidades actuales [V]

Endpoints del backend

Módulo	Endpoints	Acceso
auth	POST api/auth/login	Público
health	GET api/health	—
productos	GET (filtros q y estado: activos, desactivados, todos), GET codigo-barras/:codigo, GET :id	Cualquier usuario autenticado
productos	POST, PUT :id, DELETE :id (baja lógica: activo = false)	Administrador
proveedores	CRUD	Administrador
usuarios	CRUD (DTO valida rol con IsIn([1,2]))	Administrador
compras	GET, GET :id, POST	Administrador
ventas	GET, GET :id, POST	Administrador y Cajero
Compras: el POST es transaccional (QueryRunner). Recalcula compras.total con una consulta SUM, porque ningún trigger lo hace.
Ventas: el POST es transaccional y convierte el mensaje del trigger (sqlMessage) en BadRequest.
DTO de detalle de compra: solo id_producto, cantidad y precio_unitario.

Pantallas del frontend

Ruta	Acceso	Qué hace
/login	Público	Inicio de sesión
/dashboard	Admin	Ventas de hoy, stock bajo, compras del mes, valorización, flujo de caja de 7 días, top 5 de productos y estado del inventario. Todo se calcula en el cliente cargando las listas completas.
/productos	Admin	CRUD con baja lógica, filtro por estado y exportación del inventario a Excel
/ventas	Todos	Punto de venta con buscador, carrito y ticket. Limita la cantidad por stock_actual en el cliente.
/historial-ventas	Todos	Historial, ticket y exportación a Excel (historial_ventas o mis_ventas)
/compras	Admin	Buscador y carrito de compra
/proveedores, /usuarios	Admin	CRUD
/ y *	—	Redirigen a /ventas
Ajustes: existe AjustesPage.tsx (modo oscuro), pero no vi una ruta /ajustes en AppRoutes.tsx [?].
Productos: el formulario no tiene selector de categoría [?].
Clientes: existe la tabla clientes en la base, pero no hay módulo.
Compras: el tipo del frontend envía id_usuario en el cuerpo [?: verificar si el backend lo toma del JWT].
4. Objetivos de la tesis [T, G12]

Metodología de evaluación

Pre-test (O₁): 30 días con control manual en cuaderno.
Intervención (X): desarrollo, parametrización, carga del catálogo, instalación del sistema y capacitación.
Marcha blanca: 15 días, excluidos del análisis.
Post-test (O₂): 30 días con los mismos instrumentos, definiciones, ítems y costos unitarios.

Requisitos funcionales (Anexo 6)

RF01: registrar y mantener el catálogo (nombre, categoría, costo unitario y stock).
RF02: registrar entradas por lote (compras) con cantidad, costo y fecha de caducidad.
RF03: registrar salidas (ventas) y descontar el stock automáticamente.
RF04: consultar el stock actualizado de cada producto.
RF05: registrar el conteo físico y compararlo con el stock lógico, mostrando las diferencias.
RF06: generar alertas de productos próximos a vencer.
RF07: registrar el retiro de productos caducados y valorizar la pérdida.
RF08: emitir reportes de inventario, de movimientos y de pérdidas por caducidad.

Indicadores y fórmulas

IRA = (ítems con conteo exacto ÷ ítems auditados) × 100.
Tolerancia cero.
Auditoría física completa de los mismos 200 ítems al cierre de cada fase, con el mismo auditor y el mismo corte horario.
Stock lógico: el cuaderno en O₁ y el sistema en O₂.
TPP = T_entradas + T_verificación + T_salidas.
Se mide en segundos por lote. Un lote es un grupo de productos del mismo tipo.
Cronometraje desde que se toma el lote hasta que queda registrado.
En O₂ incluye la búsqueda y el uso del sistema.
Las jornadas sin operaciones se registran como 0.00 y se reportan aparte.
IPP = (costo de pérdidas por caducidad ÷ costo total del inventario valorizado) × 100.
Se valoriza al costo unitario de compra con el stock del conteo físico final.
Los costos son los mismos en ambas fases.
La fecha se verifica en el envase y el retiro se registra el día en que ocurre.
CRF = (requisitos aprobados ÷ 8) × 100. Se ejecuta cada requisito antes del post-test (Sí/No con evidencia).
CRS = (operaciones registradas en el sistema ÷ operaciones realizadas) × 100. Se anota cada día del post-test, contando lotes de entrada, verificación y salida.
CMB: cumple o no cumple. Capacitación de la propietaria más los 15 días de marcha blanca.
Criterio de implementación efectiva: CRF ≥ 90 %, CRS ≥ 90 % y CMB cumplido. Con 8 requisitos, 7 de 8 son 87.5 %, así que los 8 son obligatorios.

Análisis estadístico (Tablas 2 y 5)

Indicador	Unidad	Prueba (unilateral)
IRA	ítem, n = 200, pareados	McNemar exacto
TPP	jornada con operaciones (15 de 30 en el pre-test), independientes	t de Welch o U de Mann-Whitney, según Shapiro-Wilk
IPP	ítem, n = 200	Wilcoxon sobre los ítems con diferencia ≠ 0, más la diferencia del IPP global con IC bootstrap

Se usa α = 0.05 con corrección de Holm y valores p exactos. La hipótesis general se acepta si se confirman las tres específicas.

Línea base del pre-test (O₁) [T]

IRA: 79.0 % (158 de 200). Los 42 ítems inexactos son todos sobrantes: 97 unidades más en el almacén. El cuaderno registró 2,546 unidades frente a 2,643 contadas.
TPP: 2.28 s por lote (DE 1.38; mediana 2.34; mínimo 0.82; máximo 5.33). Hubo 15 de 30 jornadas con operaciones. Por actividad: entradas 0.84 s, verificación 0.88 s y salidas 0.62 s.
IPP: 1.40 %, es decir S/ 143.80 sobre un inventario de S/ 10,291.20. Hubo 19 de 200 ítems con pérdida y 34 unidades caducadas. Son perecibles: lácteos, embutidos, panes y pastelería, y fruta. El mayor es el queso fresco de 250 g, con S/ 30.00.

Instrumentos: Anexo 03 (ficha de tiempos), Anexo 04 (ficha de inventario), Anexo 05 (matriz de mermas) y Anexo 06 (lista de cotejo). Los datos del catálogo, los conteos físicos y los costos del pre-test están en los anexos 04 y 05.

5. Brechas identificadas
Requisito	Estado	Detalle
RF01	Parcial [V]	La tabla categorias existe con 1 fila y productos.id_categoria es nullable. No hay módulo ni selector de categoría.
RF02	Falta [V]	Las compras no tienen fecha de caducidad ni lote.
RF03	Existe [V]	El trigger descuenta stock y bloquea las ventas sin stock.
RF04	Existe [V]	Búsqueda y listado de productos con stock_actual.
RF05	Falta [V]	No hay módulo de conteo físico.
RF06	Falta [V]	No hay alertas de vencimiento.
RF07	Falta [V]	No hay retiros ni mermas.
RF08	Parcial [V]	Solo hay Excel de inventario y de ventas. movimientos_inventario existe en la base, pero sin entidad, endpoint ni pantalla.

Brechas adicionales [V]:

Costo congelado: no existe. precio_compra es editable y ningún trigger lo toca.
Reporte de operaciones registradas por día (CRS): no existe.
Carga masiva del catálogo: no hay importación.
Kardex: no guarda el usuario ni el lote.
Zona horaria: TypeORM no define timezone.
POS: limita por stock_actual, que incluiría productos vencidos.
Despliegue: no hay evidencia en el código.
6. Modificaciones planificadas (M1–M9)

La parte de base de datos de M2–M5 está definida en 001_estudio.sql, con el estado descrito en la sección 8 [P: no ejecutada]. El backend y el frontend no están iniciados.

Módulo	Objetivo	Base de datos	Backend	Frontend
M1 Categorías (RF01)	Catálogo con categoría	001 agrega 7 categorías (bebidas, snacks, lácteos, limpieza, embutidos, panadería y pastelería, frutas y verduras)	Entidad y CRUD de categorías, y id_categoria en el DTO de productos	Selector en el formulario de producto y filtro
M2 Perecibles y lotes (RF02, RF03)	Lotes con caducidad solo en perecibles	es_perecible, lotes, detalle_compras.fecha_caducidad y triggers de compra y venta	Entidades Lote y Producto (es_perecible), DTO y entidad de detalle de compra con fecha_caducidad	Interruptor perecible en producto, fecha de caducidad por línea de compra y POS sobre stock vigente
M3 Alertas (RF06)	Detectar lotes por vencer o vencidos	configuracion (umbral 15) y vista v_lotes_estado	Endpoints de lotes por vencer y vencidos, y umbral	Pantalla «Vencimientos» con semáforo, KPIs en el dashboard y parámetro en Ajustes
M4 Mermas (RF07)	Retirar caducados y valorizar la pérdida	mermas y triggers trg_before_insert_merma y trg_after_insert_merma	Endpoint de retiro y de historial	Pantalla de registro e historial
M5 Conteo físico (RF05, IRA)	Foto del stock lógico y cálculo del IRA	conteos, detalle_conteos, sp_abrir_conteo y sp_cerrar_conteo. Falta el procedimiento de ajuste.	Abrir, cargar cantidades, cerrar y ajustar	Pantalla de conteo completo o parcial, diferencias, IRA y Excel
M6 Kardex y reportes (RF08)	Trazabilidad y reportes	movimientos_inventario ampliada y vistas de inventario valorizado, pérdidas y resumen de conteos	Entidad y endpoint del kardex, y reportes	Pantallas de kardex y reportes con exportación a Excel
M7 Soporte de medición	Cálculo de IPP, CRS e IRA con definiciones de la tesis	costo_estudio y vistas	Reporte de IPP con costos congelados y reporte de operaciones por día	Pantalla de reportes del estudio
M8 Puesta en marcha	Datos reales y operación	sp_stock_inicial y 002_limpiar_datos_prueba.sql	Importación desde Excel o CSV	Despliegue y respaldos
M9 Técnicos	Calidad y seguridad	Scripts versionados	Zona horaria -05:00, revisión de id_usuario del DTO, secretos	Revisar la ruta /ajustes y limpiar los zips residuales
7. Estado actual de MySQL

Comprobado en los dumps [V]

Tablas (11): categorias, clientes, compras, detalle_compras, detalle_ventas, movimientos_inventario, productos, proveedores, roles, usuarios, ventas.

Relaciones:

productos → categorias.
compras → proveedores y usuarios.
detalle_compras → compras (CASCADE) y productos.
ventas → clientes y usuarios (id_usuario_cajero).
detalle_ventas → ventas (CASCADE) y productos.
movimientos_inventario → productos.
usuarios → roles.

Columnas relevantes:

productos: codigo_barras (único), nombre, id_categoria, stock_actual, stock_minimo, precio_compra, precio_venta, activo, creado_en.
detalle_*: subtotal es una columna generada.
movimientos_inventario.tipo: texto libre en VARCHAR(20), con referencia_tipo, referencia_id y stock_resultante.

Triggers originales (2):

trg_after_insert_detalle_compra suma stock y escribe un movimiento «Entrada».
trg_after_insert_detalle_venta valida stock con SIGNAL SQLSTATE '45000' y el mensaje «Error: Stock insuficiente para realizar esta venta.», resta stock y escribe «Salida».
Ninguno registra usuario ni lote.
El trigger de compras no modifica precio_compra.

No existen: procedimientos, funciones, vistas ni eventos.

Datos: 7 productos de prueba, 17 ventas (IDs 1 y 3–18; el 2 no existe), 6 compras (IDs 5–10), 56 detalles de venta, 20 de compra y 76 movimientos. Hay 1 categoría («Abarrotes»), 1 proveedor ficticio, 1 cliente («Público en General») y 2 usuarios (admin y carlos_c).

Verificaciones que hice con un script sobre los dumps:

En los 7 productos, stock_actual es igual al último stock_resultante.
Los totales de las 17 ventas y las 6 compras coinciden con la suma de sus detalles.

Problemas detectados [V]

El stock inicial de seis productos no tiene movimiento (14: 10; 15: 5; 18: 10; 21: 23; 22: 10; 24: 10), así que el kardex no se reconstruye desde cero.
Son datos de prueba, con nombres como «aaa», «Prueba» y «Coca Cola 500mlsaasas». El producto 21 está inactivo y tiene precio de venta 0.
Las fechas están en UTC.
tipo es texto libre.
La tabla clientes tiene campos personales (documento, telefono), pero no hay módulo que la use.

Pendiente de verificar [?]: si la base real coincide con el dump, el sql_mode y la zona horaria del servidor, si el registro binario está activo, los privilegios de root y el comportamiento real de los scripts nuevos.

8. Scripts SQL generados

Estado general: NINGUNO fue ejecutado en MySQL ni validado. En este entorno no hay MySQL. Solo se revisó la sintaxis a mano.

001_estudio.sql (migración principal)
Contenido:
Función fn_hoy_lima() (UTC-5).
Siete categorías nuevas.
En productos: es_perecible, costo_estudio y la restricción chk_stock_no_negativo.
En detalle_compras: fecha_caducidad.
Tablas nuevas: configuracion (con umbral_alerta_dias = 15), lotes, mermas, conteos y detalle_conteos.
movimientos_inventario pasa a ENUM (Entrada, Salida, Merma, Ajuste, Stock inicial) y agrega id_usuario e id_lote.
Triggers: reescribe trg_after_insert_detalle_compra y trg_after_insert_detalle_venta y crea trg_before_insert_merma y trg_after_insert_merma.
Procedimientos: sp_stock_inicial, sp_abrir_conteo y sp_cerrar_conteo.
Vistas: v_lotes_estado, v_inconsistencias_lotes, v_mermas_caducidad, v_inventario_valorizado y v_conteo_resumen.
Dependencias: MySQL 8.0.16+ (CHECK) y las 11 tablas existentes.
Riesgos:
Se ejecuta una sola vez (no hay ADD COLUMN IF NOT EXISTS).
Crear triggers con registro binario exige privilegios.
Tras migrar, las compras de productos perecibles sin fecha fallan hasta que el backend envíe fecha_caducidad.
No incluye el procedimiento de ajuste de stock del conteo.
001_estudio_rollback.sql
Elimina lo creado, restaura los dos triggers originales, quita las columnas agregadas y deja tipo como VARCHAR(20).
Riesgo: borra todos los datos de las tablas nuevas.
Estado: sin ejecutar. Su restauración de triggers se copió del dump.
002_limpiar_datos_prueba.sql (opcional y destructivo)
Hace TRUNCATE de todo el movimiento y de productos. Conserva categorias, clientes, proveedores, roles, usuarios y configuracion.
Ejecutar solo después de validar 001 y 003, con respaldo y justo antes de cargar el catálogo real. Reinicia los autoincrementales.
003_pruebas_humo.sql
Seis bloques dentro de una transacción con ROLLBACK final, para probar solo en una copia. Cubre lotes, FEFO, retiro, errores esperados, conteo con IRA y carga inicial.
Corrección pendiente: en el Bloque 2, el comentario de resultado esperado del kardex es impreciso. Lo correcto es: Entrada 5 → stock 5; Entrada 10 → 15; Salida 5 (lote 1) → 10; Salida 2 (lote 2) → 8.
Tres pruebas de error (3a, 3c y 4) están comentadas y se corren de una en una.
9. Decisiones funcionales y técnicas

Acordadas explícitamente con el usuario

Lotes únicamente para productos perecibles (es_perecible = 1).
Mantener el bloqueo de ventas cuando no hay stock.
Umbral de alerta de 15 días, configurable.
Los conteos no bloquean las ventas, con el stock lógico congelado a la hora de corte (el usuario delegó la elección y se tomó esta opción).
La carga inicial del post-test sale del conteo físico del cierre del pre-test, no del cuaderno. Esto es consecuencia del bloqueo de ventas: los 42 ítems inexactos son sobrantes, y con el stock del cuaderno el sistema bloquearía ventas de productos que sí existen.

Propuestas del asistente, sin confirmación explícita [P]
6. Los productos vencidos no se pueden vender. Si hay stock pero está vencido, el error indica lotes pendientes de retiro.
7. Las ventas de perecibles descuentan del lote que vence primero (FEFO).
8. El retiro con motivo «Caducidad» solo procede si el lote ya caducó.
9. costo_estudio congela los costos para valorizar y para las mermas. Si es NULL se usa precio_compra.
10. El IPP usa solo mermas con motivo «Caducidad».
11. movimientos_inventario.tipo pasa a ENUM, con usuario y lote.
12. Los cambios de esquema van en scripts numerados. No se activa synchronize.
13. Las fechas de caducidad usan fn_hoy_lima() y la conexión de NestJS usa timezone: '-05:00' [P: pendiente en el backend].
14. El ajuste de stock tras un conteo es un paso aparte del cierre, para no alterar el IRA calculado [P: sin implementar].

10. Pendientes y riesgos

Riesgos técnicos

Los scripts no están probados.
Backend y frontend sin iniciar.
Pendientes del frontend: el POS limita por stock_actual y el dashboard calcula todo en el cliente.
Seguridad: revisar si id_usuario en compras viene del JWT, la política de CORS, el JWT_SECRET y las credenciales de prueba admin y carlos_c.

Riesgo para H₁b (tiempo)

El pre-test mide 2.28 s por lote y registrar en cuaderno es casi inmediato. En el post-test, buscar y teclear en el sistema puede tardar más y rechazar la hipótesis.
Se debe diseñar la velocidad desde el inicio: lector de código de barras (ya existe GET codigo-barras/:codigo), uso solo con teclado, autocompletado, último costo precargado y registro de varias líneas.

Decisiones sin resolver

Cómo se mapea «lote de salida» a una venta del sistema y qué cuenta como «verificación» (por ejemplo, un conteo parcial). Sin eso el reporte de CRS no se puede definir.
Si el ajuste de stock posterior al conteo afecta el IRA del siguiente conteo.
Cuál anexo contiene los costos unitarios congelados (los anexos 04 y 05).
Si se amplía el esquema para múltiples lotes sin fecha conocida en la carga inicial (hoy sp_stock_inicial exige fecha).

Consultar con el asesor

La definición del TPP en el post-test.
Que los productos vencidos no se vendan.
El uso de costo_estudio.
La definición operacional del CRS.
Que el pre-test no tuvo reconteo a ciegas ni doble cronometraje, y que esos controles se aplican solo en el post-test (la propia tesis lo reconoce como limitación).

Confidencialidad: si el repositorio es público, no publicar los anexos con el nombre del negocio ni datos reales sin el consentimiento de la propietaria.

11. Plan de implementación
Validar SQL: restaurar el dump en una base de prueba, ejecutar 001, correr 003 por bloques y corregir lo que falle. No avanzar sin esto.
M2 (lotes y perecibles): entidades, DTO y servicio de compras con fecha_caducidad, y ajuste del POS al stock vigente.
M4 (mermas): depende de los lotes de M2.
M3 (alertas): depende de los lotes y de configuracion.
M1 (categorías): puede hacerse en paralelo, antes del conteo parcial.
M5 (conteo físico): crear antes el procedimiento de ajuste.
M6 (kardex y reportes): depende de M4 y M5.
M7 (soporte de medición): depende de M4–M6.
M8 y M9: importación del catálogo real desde los anexos 04 y 05, limpieza de datos de prueba, despliegue y respaldos.

Pruebas necesarias

Pruebas SQL (003).
Pruebas de API para compras, ventas, mermas y conteos.
Regresión de los flujos actuales con productos no perecibles.
Pruebas de aceptación de RF01–RF08 con capturas de evidencia, que alimentan el CRF.
12. Instrucciones para Antigravity

Qué revisar primero

Este documento completo.
Las entidades, DTOs y servicios de productos, compras y ventas.
package.json y versiones, el .env de ejemplo y cómo se configura TypeORM.
Las rutas del frontend, AdminLayout y los servicios y tipos.
Los cuatro scripts SQL, comparados con el esquema real.

Reglas a respetar

Respetar el stack: NestJS + TypeORM + MySQL y React + TypeScript + Vite. No agregar frameworks sin autorización.
No activar synchronize. Todo cambio de esquema va en scripts SQL numerados.
Conservar nombres: tablas, campos, módulos, roles (Administrador y Cajero), indicadores (IRA, TPP, IPP, CRF, CRS, CMB) y requisitos (RF01–RF08).
Los errores de reglas en base de datos usan SQLSTATE '45000' con mensajes que empiezan con «Error:». El servicio de ventas depende de ese patrón.
Mantener los servicios transaccionales (QueryRunner) y la validación de DTOs.
Interfaz y mensajes en español.

No modificar sin autorización

La base de datos: esquema, triggers y datos.
Los scripts SQL ya generados.
.env, secretos y credenciales.
Las versiones de dependencias.
Los contratos de los endpoints existentes.
La configuración de autenticación y los roles.
Los documentos de tesis y sus cifras.
Contexto inicial para el agente Antigravity

Estás recibiendo un proyecto de tesis de ingeniería de sistemas. El sistema de inventario ya funciona para compras, ventas y stock, y se está adaptando para que la tesis pueda medir un pre-test y un post-test.

Tu primera tarea es solo auditar el repositorio y contrastarlo con este documento. No modifiques archivos, no ejecutes migraciones y no alteres la base de datos.

La auditoría debe entregar un informe con:

Las diferencias entre el repositorio y este informe: archivos, endpoints, entidades, rutas y dependencias con sus versiones.
Las contradicciones entre el código, el esquema de la base y los scripts 001–003.
Lo que este informe afirma como existente o faltante y que el repositorio desmienta.
Los problemas de seguridad o calidad que veas, como residuos (los .zip dentro de src), rutas sin enlazar y datos sensibles.
Una lista de preguntas para el equipo antes de cualquier cambio.

Luego espera autorización explícita. El primer paso posterior será validar 001_estudio.sql y 003_pruebas_humo.sql en una copia de la base.