# 04. Módulos Funcionales y Flujos de Operación

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 12 de noviembre de 2026  
**Propósito:** Descripción operativa detallada de los módulos del sistema y diagramas de secuencia de los flujos críticos de inventario  
**Fuente:** Inspección del código en `backend/src/`, `frontend/src/` y triggers transaccionales en MySQL  

---

## 1. Módulos Funcionales del Sistema

### 1.1. Módulo de Autenticación y Control de Sesión
- **Descripción:** Control de acceso seguro al sistema mediante usuario y contraseña, emisión de tokens JWT e hidratación del contexto de usuario (`AuthContext`).
- **Pantalla:** `/login` (`frontend/src/pages/LoginPage.tsx`), formulario de acceso con validación en tiempo real.
- **Validaciones:** Comprobación de usuario activo, correspondencia de contraseña con hash bcrypt y expiración automática tras 8 horas.

### 1.2. Módulo de Catálogo de Productos y Categorías
- **Descripción:** Registro y mantenimiento de la información maestra de los productos. Permite asociar categorías, precios, costos (histórico y de estudio), código de barras y marcar la condición de perecible.
- **Pantalla:** `/productos` (`frontend/src/pages/ProductosPage.tsx`), listado con filtros por estado (Activos, Desactivados, Todos), búsqueda textual/código de barras, modal de creación/edición (`ProductoFormModal.tsx`) y exportación a Excel.
- **Validaciones:** Código de barras único (`UNIQUE KEY codigo_barras`), nombre no vacío, precios y stocks no negativos (`CHECK stock_actual >= 0`).

### 1.3. Módulo de Compras e Ingreso de Lotes (Entradas)
- **Descripción:** Gestión de órdenes de compra a proveedores. Permite seleccionar múltiples productos, registrar cantidades recibidas, costos unitarios y fechas de vencimiento obligatorias en productos perecibles.
- **Pantalla:** `/compras` (`frontend/src/pages/ComprasPage.tsx`), buscador con autocompletado (`BuscadorProductoCompra.tsx`), selector de proveedor y carrito de compra (`CarritoCompra.tsx`).
- **Validaciones:** Para perecibles (`es_perecible = 1`), la fecha de caducidad es requerida y debe ser estrictamente posterior o igual a la fecha actual de Lima (`fn_hoy_lima()`).

### 1.4. Módulo de Punto de Venta — POS (Salidas)
- **Descripción:** Facturación rápida en mostrador para la venta de productos al público. Soporta lectura directa mediante lector de códigos de barras, carrito interactivo y emisión de comprobantes internos (tickets).
- **Pantalla:** `/ventas` (`frontend/src/pages/VentasPage.tsx`), buscador con soporte para escáner (`BuscadorProducto.tsx`), carrito (`CarritoVenta.tsx`) y modal de confirmación con impresión de ticket.
- **Validaciones:** Bloqueo automático si el stock es insuficiente o si el stock físico restante corresponde a lotes ya caducados. Las salidas de perecibles se consumen según el principio FEFO (*First Expired, First Out*).

### 1.5. Módulo de Auditoría y Conteo Físico (IRA)
- **Descripción:** Herramienta para realizar tomas de inventario físico y contrastarlas con las existencias lógicas del sistema, calculando el indicador $IRA$. Permite aperturas de conteo completas (todo el catálogo activo) o parciales (por categoría).
- **Pantalla:** `/conteos` (`frontend/src/pages/ConteosPage.tsx`), interfaz de control para abrir conteo, planilla tabular de ingreso de cantidades físicas, visualizador de diferencias en tiempo real y cierre oficial.
- **Validaciones:** No se permite abrir más de un conteo simultáneamente; el conteo parcial exige especificar la categoría; no se permite cerrar si existen productos sin cantidad física registrada.

### 1.6. Módulo de Trazabilidad de Lotes y Alertas de Vencimiento
- **Descripción:** Supervisión del ciclo de vida de los productos perecibles en almacén mediante semaforización basada en el umbral configurable de días previos a la caducidad.
- **Pantalla:** `/vencimientos` (`frontend/src/pages/VencimientosPage.tsx`), vista semafórica con pestañas de filtro (`Todos`, `Vencidos`, `Por vencer`, `Vigentes`), tarjetas de resumen y acceso al modal de registro de merma.
- **Validaciones:** Un lote pasa a `Por vencer` cuando `dias_restantes <= umbral` y a `Vencido` cuando la fecha es menor a hoy.

### 1.7. Módulo de Bajas y Mermas por Caducidad (IPP)
- **Descripción:** Registro oficial de descarte de productos expirados o dañados, valorizando la pérdida económica según el `costo_estudio` congelado.
- **Pantalla:** Modal `RegistrarMermaModal.tsx` integrado en la vista de vencimientos.
- **Validaciones:** La merma por motivo `'Caducidad'` solo puede registrarse si la fecha del lote ya venció; la cantidad a retirar no puede superar la disponibilidad del lote.

### 1.8. Módulo de Kardex y Movimientos de Inventario
- **Descripción:** Consulta cronológica inmutable de todas las entradas, salidas, mermas, ajustes y cargas iniciales, identificando fecha, usuario responsable, producto, lote y stock resultante.
- **Pantalla:** `/kardex` (`frontend/src/pages/KardexPage.tsx`), tabla con filtros por rango de fechas, tipo de movimiento y producto, con exportación a Excel.

### 1.9. Módulo de Reportes Analíticos de Tesis
- **Descripción:** Consolidación de métricas de la investigación: inventario valorizado global y por categoría, indicadores $IRA$ e $IPP$, y matriz de operaciones diarias ($CRS$).
- **Pantalla:** `/reportes` (`frontend/src/pages/ReportesPage.tsx`), gráficos analíticos, métricas clave y exportación a Excel.

---

## 2. Diagramas de Secuencia de los Flujos Principales

### 2.1. Flujo 1: Registro de Entrada de Lote (Compra de Mercadería)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrador
    participant UI as Frontend (ComprasPage / Carrito)
    participant API as Backend (ComprasController / Service)
    participant BD as MySQL (TypeORM + Triggers)

    Admin->>UI: Selecciona proveedor y busca producto perecible
    UI-->>Admin: Solicita cantidad, costo y fecha de caducidad
    Admin->>UI: Ingresa datos y confirma "Registrar Compra"
    UI->>API: POST /api/compras {id_proveedor, items: [{id_producto, cantidad, precio_unitario, fecha_caducidad}]}
    Note over API: Inicia transacción ACID (QueryRunner)
    API->>BD: INSERT INTO compras (fecha, id_proveedor, id_usuario, total)
    API->>BD: INSERT INTO detalle_compras (id_compra, id_producto, cantidad, precio_unitario, fecha_caducidad)
    Note over BD: Se activa trg_after_insert_detalle_compra
    alt fecha_caducidad < fn_hoy_lima()
        BD-->>API: Error SQLSTATE 45000: 'La fecha de caducidad ya venció'
        API-->>UI: 400 Bad Request (Mensaje de error)
        UI-->>Admin: Muestra notificación de error (Sonner)
    else Datos válidos
        BD->>BD: INSERT INTO lotes (crea lote con stock inicial y disponible)
        BD->>BD: UPDATE productos SET stock_actual = stock_actual + cantidad
        BD->>BD: INSERT INTO movimientos_inventario (tipo 'Entrada', id_lote, id_usuario)
        API->>BD: Commit de la transacción
        API-->>UI: 201 Created {id_compra, total}
        UI-->>Admin: Notificación de compra exitosa y limpia carrito
    end
```

---

### 2.2. Flujo 2: Verificación de Inventario Físico (Conteo e Indicador IRA)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrador
    participant UI as Frontend (ConteosPage)
    participant API as Backend (ConteosController / Service)
    participant SP as Stored Procedures (MySQL)

    Admin->>UI: Clic en "Nuevo Conteo" (Completo o Parcial)
    UI->>API: POST /api/conteos/abrir {tipo, id_categoria, observacion}
    API->>SP: CALL sp_abrir_conteo(tipo, id_usuario, id_categoria, observacion)
    alt Ya existe un conteo en estado 'Abierto'
        SP-->>API: Error SQLSTATE 45000: 'Ya existe un conteo abierto'
        API-->>UI: 400 Bad Request
        UI-->>Admin: Alerta de conflicto
    else Apertura válida
        SP->>SP: INSERT INTO conteos (estado 'Abierto', fecha_corte = NOW())
        SP->>SP: INSERT INTO detalle_conteos (copia productos activos y congela stock_logico)
        SP-->>API: Retorna id_conteo
        API-->>UI: 201 Created (Detalle de productos congelados)
        UI-->>Admin: Muestra planilla de conteo en pantalla
    end

    Admin->>UI: Ingresa stock físico contado ítem por ítem
    UI->>API: PUT /api/conteos/:id/cantidades {items: [{id_producto, stock_fisico}]}
    API->>SP: UPDATE detalle_conteos SET stock_fisico = ...
    Note over SP: Columnas generadas calculan: diferencia = stock_fisico - stock_logico y exacto (1 o 0)
    API-->>UI: 200 OK (Planilla actualizada con diferencias)

    Admin->>UI: Clic en "Cerrar Conteo"
    UI->>API: POST /api/conteos/:id/cerrar
    API->>SP: CALL sp_cerrar_conteo(id_conteo)
    alt Hay productos con stock_fisico IS NULL
        SP-->>API: Error SQLSTATE 45000: 'Hay ítems sin conteo registrado'
        API-->>UI: 400 Bad Request
        UI-->>Admin: Alerta: faltan registrar ítems
    else Cierre exitoso
        SP->>SP: Marca movimiento_posterior si hubo ventas tras el corte
        SP->>SP: UPDATE conteos SET estado = 'Cerrado', fecha_cierre = NOW()
        SP->>SP: Calcula: IRA = 100 * exactos / auditados
        SP-->>API: Retorna {items_auditados, items_exactos, ira_porcentaje}
        API-->>UI: 200 OK con resultado del IRA
        UI-->>Admin: Muestra resumen oficial del IRA y exportación a Excel
    end
```

---

### 2.3. Flujo 3: Registro de Salida (Venta en POS con Control FEFO)

```mermaid
sequenceDiagram
    autonumber
    actor Cajero as Cajero / Administrador
    participant UI as Frontend (VentasPage / POS)
    participant API as Backend (VentasController / Service)
    participant BD as MySQL (Trigger trg_after_insert_detalle_venta)

    Cajero->>UI: Escanea código de barras o busca producto
    UI->>UI: Agrega al carrito y verifica stock_actual en cliente
    Cajero->>UI: Presiona "Cobrar y Finalizar Venta"
    UI->>API: POST /api/ventas {id_cliente: 1, items: [{id_producto, cantidad, precio_unitario}]}
    Note over API: Inicia transacción ACID (QueryRunner)
    API->>BD: INSERT INTO ventas (fecha, id_cliente, id_usuario_cajero, total)
    API->>BD: INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario)
    Note over BD: Se activa trg_after_insert_detalle_venta
    alt stock_actual < cantidad
        BD-->>API: Error SQLSTATE 45000: 'Stock insuficiente'
        API-->>UI: 400 Bad Request
        UI-->>Cajero: Alerta de stock insuficiente
    else Producto Perecible con Lotes Vencidos
        alt Suma de lotes con fecha >= hoy < cantidad
            BD-->>API: Error SQLSTATE 45000: 'Stock vigente insuficiente; lotes vencidos pendientes de retiro'
            API-->>UI: 400 Bad Request
            UI-->>Cajero: Alerta: producto bloqueado por caducidad
        else Stock vigente suficiente
            loop Para cada lote vigente (ordenado por fecha_caducidad ASC - FEFO)
                BD->>BD: UPDATE lotes SET cantidad_disponible = cantidad_disponible - tomar
                BD->>BD: INSERT INTO movimientos_inventario (tipo 'Salida', id_lote, id_usuario)
            end
            BD->>BD: UPDATE productos SET stock_actual = stock_actual - cantidad
            API->>BD: Commit de la transacción
            API-->>UI: 201 Created {id_venta, total}
            UI->>UI: Genera ticket monoespaciado (generarTicketVenta.ts)
            UI-->>Cajero: Abre ventana de impresión térmica y limpia venta
        end
    end
```
