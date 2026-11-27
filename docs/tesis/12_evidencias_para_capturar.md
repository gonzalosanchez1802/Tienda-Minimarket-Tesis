# 12. Catálogo de Evidencias y Capturas de Pantalla para la Tesis

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 12 de noviembre de 2026  
**Referencia metodológica:** Anexo 06 de `Proyecto de Tesis - Resultados v2.pdf` (Lista de cotejo del indicador CRF)  
**Propósito:** Guía de captura manual de evidencias visuales para el tesista, requeridas para el cuerpo del informe de tesis y los anexos de validación del software  
**Fuente:** Rutas declaradas en `frontend/src/routes/AppRoutes.tsx` y vistas funcionales de React  

---

> [!IMPORTANT]
> **PROTOCOLO OBLIGATORIO PREVIO A LA TOMA DE CAPTURAS:**
> 1. **Momento de captura:** Las capturas de pantalla deben tomarse con el **catálogo real cargado** mediante la propuesta definitiva `docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql`. Nunca capturar con la base de datos vacía o con datos de prueba ficticios.
> 2. **Stock inicial definitivo disponible (Anexo N°09):** Tras la ejecución de la Ronda 3, la base de datos local opera con el stock inicial definitivo de **2,638 unidades** ($S/\ 8,919.84$ a costo de compra, 32 lotes perecibles con 305 unidades, fecha 03/10/2026). Por tanto, **queda autorizada la toma de las capturas de pantalla** de catálogo, productos, kardex inicial y configuración.
> 3. **Privacidad y confidencialidad:** Las pantallas deben reflejar los datos de mercadería del catálogo real y nombres institucionales de perfil (`Administrador`, `Cajero`), **sin incluir datos personales sensibles** (DNI reales, teléfonos personales ni credenciales de acceso).
> 4. **Advertencia sobre pantallas de CRS e IPP (Valores en cero):** Si la base de datos se encuentra recién inicializada y aún no se han registrado las transacciones diarias del post-test, las pantallas de operaciones diarias (`/reportes` para CRS) y de mermas por vencimiento acumuladas (para IPP) **mostrarán ceros o tablas vacías**. **NO capture pantallas vacías para el informe final**: para esas evidencias específicas (N° 14 y N° 15), realice primero las pruebas funcionales de simulación de compra/venta/merma (como en CP-05, CP-08 y CP-10) o tome las capturas durante el post-test con actividad real acumulada.

---

## 1. Instrucciones para la Toma de Evidencias

Dado que el software cuenta con una interfaz web completa en funcionamiento, el autor de la tesis o el equipo de investigación debe tomar las capturas de pantalla de forma manual en un navegador web, respetando las siguientes directrices académicas:

1. **Resolución y Formato:** Capturar en resolución estándar mínima de 1920 × 1080 px (Full HD), en formato PNG para evitar distorsiones de compresión.
2. **Tema Visual:** Utilizar preferentemente el tema claro (*Light Mode*) para facilitar la legibilidad e impresión en el documento de tesis.
3. **Consistencia de Datos:** Asegurarse de que los nombres de productos y categorías correspondan al catálogo real del minimarket y no a datos de prueba informales.
4. **Nomenclatura:** Guardar los archivos de imagen en una carpeta `docs/tesis/capturas/` siguiendo los nombres sugeridos en la tabla.

---

## 2. Matriz de Capturas de Pantalla Requeridas

| N° | Nombre de Archivo Sugerido | Ruta / Pantalla a Abrir | Elementos que deben observarse claramente | Requisito / Indicador que Evidencia |
| :---: | :--- | :--- | :--- | :---: |
| **01** | `evidencia_01_login.png` | `/login` | Formulario centrado con campos de Usuario, Contraseña, botón de inicio de sesión y mensaje de bienvenida. | RNF01, Seguridad |
| **02** | `evidencia_02_dashboard.png` | `/dashboard` | Tarjetas de resumen (ventas del día, compras del mes, productos con stock bajo, inventario valorizado) y gráfico de flujo de caja. | Visión general del sistema |
| **03** | `evidencia_03_catalogo_productos.png` | `/productos` | Tabla con listado de productos activos, código interno (1 a 200), categoría, stock actual, costo de compra, costo de estudio y switch de perecible. | **RF01**, **RF04** |
| **04** | `evidencia_04_modal_producto.png` | `/productos` (Modal) | Formulario de registro de producto con selector de categorías y activación de la opción "Es perecible". | **RF01** |
| **05** | `evidencia_05_registro_compra_lote.png` | `/compras` | Carrito de compra con proveedor seleccionado, producto perecible añadido, cantidad y campo obligatorio de **Fecha de caducidad**. | **RF02** |
| **06** | `evidencia_06_punto_de_venta_pos.png` | `/ventas` | Pantalla de mostrador (POS) con buscador de productos activo (búsqueda por nombre o código interno 1 a 200), carrito de venta con cantidades, stock vigente visible y total a cobrar. | **RF03**, **RF04** |
| **07** | `evidencia_07_ticket_venta.png` | `/ventas` (Ticket) | Cuadro de diálogo de impresión del navegador mostrando el ticket térmico estructurado con fecha, detalle de productos y total. | **RF03**, RNF07 |
| **08** | `evidencia_08_apertura_conteo.png` | `/conteos` (Modal) | Modal de apertura de nuevo conteo físico, seleccionando tipo "Completo" o "Parcial" y hora de corte registrada. | **RF05**, **IRA** |
| **09** | `evidencia_09_planilla_conteo_ira.png` | `/conteos` (Planilla) | Tabla de auditoría física con columnas: Producto, Stock Lógico congelado, Stock Físico ingresado, Diferencia calculada y marca de Exacto (Sí/No). | **RF05**, **IRA** |
| **10** | `evidencia_10_cierre_conteo_ira.png` | `/conteos` (Resumen) | Tarjeta de resultado tras cerrar el conteo, mostrando el porcentaje del indicador IRA calculado (ej. $IRA = 100\times \text{exactos}/\text{auditados}$). | **RF05**, **IRA** |
| **11** | `evidencia_11_semaforo_vencimientos.png` | `/vencimientos` | Panel semafórico de lotes clasificados por pestañas: `Vencidos` (rojo), `Por vencer` (ámbar) y `Vigentes` (verde), indicando días restantes. | **RF06**, Alertas |
| **12** | `evidencia_12_registro_merma_caducidad.png` | `/vencimientos` (Modal) | Modal de confirmación de descarte de lote vencido, seleccionando motivo "Caducidad", cantidad y cálculo de pérdida económica. | **RF07**, **IPP** |
| **13** | `evidencia_13_reporte_inventario_valorizado.png` | `/reportes` | Tabla y gráfico de inventario valorizado global y desglosado por categoría según `costo_estudio` congelado. | **RF08**, **IPP** |
| **14** | `evidencia_14_reporte_indicadores_estudio.png` | `/reportes` | Vista analítica del estudio de tesis con métricas consolidadas de $IRA$ (último conteo) e $IPP$ (pérdidas acumuladas por caducidad). | **RF08**, IRA / IPP |
| **15** | `evidencia_15_operaciones_diarias_crs.png` | `/reportes` | Matriz de operaciones registradas día por día (compras, lotes de entrada, ventas, mermas, conteos) demostrando el uso efectivo ($CRS$). | **RF08**, **CRS** |
| **16** | `evidencia_16_kardex_movimientos.png` | `/kardex` | Historial cronológico de movimientos filtrado por fechas, mostrando tipos (Entrada, Salida, Merma, Stock inicial), usuario y stock resultante. | **RF08**, Auditoría |
| **17** | `evidencia_17_gestion_usuarios_roles.png` | `/usuarios` | Tabla de usuarios del sistema mostrando roles asignados (Administrador y Cajero) y estado activo/inactivo. | **RF09**, RBAC |
| **18** | `evidencia_18_gestion_proveedores.png` | `/proveedores` | Catálogo de proveedores registrados con RUC/DNI y datos de contacto. | **RF10**, Proveedores |
| **19** | `evidencia_19_ajustes_sistema.png` | `/ajustes` | Pantalla de configuración del sistema donde se parametriza el umbral de alerta de caducidad (en días) y modo visual. | Configuración |
