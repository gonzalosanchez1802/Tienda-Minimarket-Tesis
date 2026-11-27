# 03. Modelo de Datos y Esquema de Base de Datos

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 12 de noviembre de 2026  
**Motor de base de datos:** MySQL Server 8.0.40 (Win64)  
**Motor de almacenamiento:** InnoDB (Transaccional ACID, soporte de llaves foráneas y bloqueos de fila)  
**Juego de caracteres y colación:** `utf8mb4` / `utf8mb4_0900_ai_ci`  
**Fuente:** `database/tienda_minimarket.sql`, `database/migrations/001_estudio.sql` y modelos de TypeORM en backend  

---

## 1. Diagrama Entidad-Relación (Mermaid)

El siguiente diagrama representa las 16 tablas del esquema relacional `tienda_minimarket` tras la aplicación de la migración del estudio (`001_estudio.sql`):

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : "asigna permisos"
    CATEGORIAS ||--o{ PRODUCTOS : "clasifica"
    PROVEEDORES ||--o{ COMPRAS : "abastece"
    USUARIOS ||--o{ COMPRAS : "registra"
    USUARIOS ||--o{ VENTAS : "despacha (cajero)"
    USUARIOS ||--o{ MERMAS : "autoriza"
    USUARIOS ||--o{ CONTEOS : "ejecuta"
    USUARIOS ||--o{ MOVIMIENTOS_INVENTARIO : "audita"
    CLIENTES ||--o{ VENTAS : "compra"
    
    COMPRAS ||--|{ DETALLE_COMPRAS : "contiene"
    PRODUCTOS ||--o{ DETALLE_COMPRAS : "se adquiere"
    
    VENTAS ||--|{ DETALLE_VENTAS : "contiene"
    PRODUCTOS ||--o{ DETALLE_VENTAS : "se vende"
    
    DETALLE_COMPRAS ||--o| LOTES : "origina"
    PRODUCTOS ||--o{ LOTES : "controla stock lote"
    LOTES ||--o{ MERMAS : "se da de baja"
    PRODUCTOS ||--o{ MERMAS : "registra merma"
    
    PRODUCTOS ||--o{ MOVIMIENTOS_INVENTARIO : "registra kardex"
    LOTES ||--o{ MOVIMIENTOS_INVENTARIO : "traza lote"
    
    CONTEOS ||--|{ DETALLE_CONTEOS : "incluye"
    PRODUCTOS ||--o{ DETALLE_CONTEOS : "se audita físicamente"

    CONFIGURACION {
        string clave PK
        string valor
        string descripcion
        timestamp actualizado_en
    }

    CATEGORIAS {
        int id_categoria PK
        string nombre UK
    }

    ROLES {
        int id_rol PK
        string nombre UK
    }

    USUARIOS {
        int id_usuario PK
        string nombre_completo
        string usuario UK
        string password_hash
        int id_rol FK
        boolean activo
        timestamp creado_en
    }

    CLIENTES {
        int id_cliente PK
        string nombre
        string documento
        string tipo_documento
        string telefono
    }

    PROVEEDORES {
        int id_proveedor PK
        string nombre
        string ruc_dni
        string telefono
        string direccion
        boolean activo
    }

    PRODUCTOS {
        int id_producto PK
        string codigo_barras UK
        string nombre
        int id_categoria FK
        decimal stock_actual
        decimal stock_minimo
        decimal precio_compra
        decimal costo_estudio
        decimal precio_venta
        boolean activo
        boolean es_perecible
        timestamp creado_en
    }

    COMPRAS {
        int id_compra PK
        timestamp fecha
        int id_proveedor FK
        int id_usuario FK
        decimal total
    }

    DETALLE_COMPRAS {
        int id_detalle_compra PK
        int id_compra FK
        int id_producto FK
        decimal cantidad
        decimal precio_unitario
        date fecha_caducidad
        decimal subtotal
    }

    LOTES {
        int id_lote PK
        int id_producto FK
        int id_detalle_compra FK
        date fecha_caducidad
        decimal cantidad_inicial
        decimal cantidad_disponible
        decimal costo_unitario
        timestamp creado_en
    }

    VENTAS {
        int id_venta PK
        timestamp fecha
        int id_cliente FK
        int id_usuario_cajero FK
        string tipo_comprobante
        decimal total
    }

    DETALLE_VENTAS {
        int id_detalle_venta PK
        int id_venta FK
        int id_producto FK
        decimal cantidad
        decimal precio_unitario
        decimal subtotal
    }

    MERMAS {
        int id_merma PK
        int id_lote FK
        int id_producto FK
        decimal cantidad
        enum motivo
        decimal costo_unitario
        decimal perdida
        timestamp fecha
        int id_usuario FK
        string observacion
    }

    MOVIMIENTOS_INVENTARIO {
        int id_movimiento PK
        enum tipo
        int id_producto FK
        decimal cantidad
        decimal stock_resultante
        timestamp fecha
        string motivo
        string referencia_tipo
        int referencia_id
        int id_usuario FK
        int id_lote FK
    }

    CONTEOS {
        int id_conteo PK
        enum tipo
        enum estado
        timestamp fecha_corte
        timestamp fecha_cierre
        int id_usuario FK
        string observacion
    }

    DETALLE_CONTEOS {
        int id_detalle_conteo PK
        int id_conteo FK
        int id_producto FK
        decimal stock_logico
        decimal stock_fisico
        decimal diferencia
        boolean exacto
        boolean movimiento_posterior
    }
```

---

## 2. Diccionario de Tablas del Sistema

### 2.1. Tabla `configuracion`
- **Propósito:** Almacena parámetros operativos del sistema en formato clave-valor.
- **Columnas:**
  - `clave` (VARCHAR(50), NOT NULL, PK): Clave identificadora del parámetro.
  - `valor` (VARCHAR(100), NOT NULL): Valor del parámetro.
  - `descripcion` (VARCHAR(200), NULL): Detalle funcional del parámetro.
  - `actualizado_en` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP).
- **Semilla inicial:** `('umbral_alerta_dias', '15', 'Días antes de la caducidad en que un lote pasa a estado "Por vencer"')`.

### 2.2. Tabla `categorias`
- **Propósito:** Clasificación de los productos del catálogo.
- **Columnas:**
  - `id_categoria` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `nombre` (VARCHAR(80), NOT NULL, UNIQUE).
- **Semilla inicial:** 8 categorías (`Abarrotes`, `Bebidas`, `Snacks`, `Lácteos`, `Limpieza`, `Embutidos`, `Panadería y pastelería`, `Frutas y verduras`).

### 2.3. Tabla `roles`
- **Propósito:** Catálogo de perfiles de autorización de usuarios.
- **Columnas:**
  - `id_rol` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `nombre` (VARCHAR(30), NOT NULL, UNIQUE).
- **Semilla inicial:** `1 = Administrador`, `2 = Cajero`.

### 2.4. Tabla `usuarios`
- **Propósito:** Cuentas de acceso autenticado al sistema.
- **Columnas:**
  - `id_usuario` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `nombre_completo` (VARCHAR(120), NOT NULL).
  - `usuario` (VARCHAR(50), NOT NULL, UNIQUE).
  - `password_hash` (VARCHAR(255), NOT NULL): Hash bcrypt (`$2b$10$...`).
  - `id_rol` (INT, NOT NULL, FK → `roles.id_rol`).
  - `activo` (TINYINT(1), NOT NULL, DEFAULT 1).
  - `creado_en` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP).

### 2.5. Tabla `clientes`
- **Propósito:** Registro de destinatarios de ventas en mostrador.
- **Columnas:**
  - `id_cliente` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `nombre` (VARCHAR(150), NOT NULL).
  - `documento` (VARCHAR(20), NULL).
  - `tipo_documento` (VARCHAR(10), DEFAULT 'DNI').
  - `telefono` (VARCHAR(30), NULL).
- **Semilla inicial:** `id_cliente = 1`, `nombre = 'Público en General'`.

### 2.6. Tabla `proveedores`
- **Propósito:** Empresas o distribuidores que abastecen mercadería.
- **Columnas:**
  - `id_proveedor` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `nombre` (VARCHAR(150), NOT NULL).
  - `ruc_dni` (VARCHAR(20), NULL).
  - `telefono` (VARCHAR(30), NULL).
  - `direccion` (VARCHAR(200), NULL).
  - `activo` (TINYINT(1), NOT NULL, DEFAULT 1).

### 2.7. Tabla `productos`
- **Propósito:** Catálogo maestro de ítems de inventario y control de existencias.
- **Columnas:**
  - `id_producto` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `codigo_barras` (VARCHAR(50), NULL, UNIQUE).
  - `nombre` (VARCHAR(150), NOT NULL).
  - `id_categoria` (INT, NULL, FK → `categorias.id_categoria`).
  - `stock_actual` (DECIMAL(12,2), NOT NULL, DEFAULT 0.00).
  - `stock_minimo` (DECIMAL(12,2), NOT NULL, DEFAULT 0.00).
  - `precio_compra` (DECIMAL(12,2), NOT NULL, DEFAULT 0.00).
  - `costo_estudio` (DECIMAL(12,2), NULL): Costo unitario congelado para el estudio de tesis.
  - `precio_venta` (DECIMAL(12,2), NOT NULL, DEFAULT 0.00).
  - `activo` (TINYINT(1), NOT NULL, DEFAULT 1).
  - `es_perecible` (TINYINT(1), NOT NULL, DEFAULT 0): Bandera que indica si el producto requiere control de lotes y caducidad.
  - `creado_en` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP).
- **Restricciones:** `CONSTRAINT chk_stock_no_negativo CHECK (stock_actual >= 0)`.

### 2.8. Tabla `compras`
- **Propósito:** Cabecera de órdenes de compra e ingreso de mercadería.
- **Columnas:**
  - `id_compra` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `fecha` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP).
  - `id_proveedor` (INT, NOT NULL, FK → `proveedores.id_proveedor`).
  - `id_usuario` (INT, NOT NULL, FK → `usuarios.id_usuario`).
  - `total` (DECIMAL(12,2), NOT NULL, DEFAULT 0.00).

### 2.9. Tabla `detalle_compras`
- **Propósito:** Líneas de detalle de mercadería comprada.
- **Columnas:**
  - `id_detalle_compra` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `id_compra` (INT, NOT NULL, FK → `compras.id_compra` ON DELETE CASCADE).
  - `id_producto` (INT, NOT NULL, FK → `productos.id_producto`).
  - `cantidad` (DECIMAL(12,2), NOT NULL).
  - `precio_unitario` (DECIMAL(12,2), NOT NULL).
  - `fecha_caducidad` (DATE, NULL): Fecha de expiración (obligatoria para productos perecibles).
  - `subtotal` (DECIMAL(12,2), GENERATED ALWAYS AS (cantidad * precio_unitario) STORED).

### 2.10. Tabla `lotes`
- **Propósito:** Trazabilidad individual de lotes perecibles y control FEFO.
- **Columnas:**
  - `id_lote` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `id_producto` (INT, NOT NULL, FK → `productos.id_producto`).
  - `id_detalle_compra` (INT, NULL, FK → `detalle_compras.id_detalle_compra` ON DELETE SET NULL).
  - `fecha_caducidad` (DATE, NOT NULL).
  - `cantidad_inicial` (DECIMAL(12,2), NOT NULL).
  - `cantidad_disponible` (DECIMAL(12,2), NOT NULL).
  - `costo_unitario` (DECIMAL(12,2), NOT NULL).
  - `creado_en` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP).
- **Restricciones e Índices:**
  - `CONSTRAINT chk_lotes_cantidades CHECK (cantidad_inicial > 0 AND cantidad_disponible >= 0 AND cantidad_disponible <= cantidad_inicial)`.
  - `KEY idx_lotes_producto_cad (id_producto, fecha_caducidad)`.
  - `KEY idx_lotes_caducidad (fecha_caducidad)`.

### 2.11. Tabla `ventas`
- **Propósito:** Cabecera de transacciones de venta en mostrador (POS).
- **Columnas:**
  - `id_venta` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `fecha` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP).
  - `id_cliente` (INT, NOT NULL, DEFAULT 1, FK → `clientes.id_cliente`).
  - `id_usuario_cajero` (INT, NOT NULL, FK → `usuarios.id_usuario`).
  - `tipo_comprobante` (VARCHAR(20), NOT NULL, DEFAULT 'Nota').
  - `total` (DECIMAL(12,2), NOT NULL, DEFAULT 0.00).

### 2.12. Tabla `detalle_ventas`
- **Propósito:** Líneas de detalle de productos vendidos.
- **Columnas:**
  - `id_detalle_venta` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `id_venta` (INT, NOT NULL, FK → `ventas.id_venta` ON DELETE CASCADE).
  - `id_producto` (INT, NOT NULL, FK → `productos.id_producto`).
  - `cantidad` (DECIMAL(12,2), NOT NULL).
  - `precio_unitario` (DECIMAL(12,2), NOT NULL).
  - `subtotal` (DECIMAL(12,2), GENERATED ALWAYS AS (cantidad * precio_unitario) STORED).

### 2.13. Tabla `mermas`
- **Propósito:** Registro formal de bajas y descarte de productos caducados o deteriorados.
- **Columnas:**
  - `id_merma` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `id_lote` (INT, NOT NULL, FK → `lotes.id_lote`).
  - `id_producto` (INT, NOT NULL, FK → `productos.id_producto`).
  - `cantidad` (DECIMAL(12,2), NOT NULL).
  - `motivo` (ENUM('Caducidad', 'Deterioro', 'Otro'), NOT NULL, DEFAULT 'Caducidad').
  - `costo_unitario` (DECIMAL(12,2), NOT NULL, DEFAULT 0.00).
  - `perdida` (DECIMAL(12,2), GENERATED ALWAYS AS (cantidad * costo_unitario) STORED).
  - `fecha` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP).
  - `id_usuario` (INT, NOT NULL, FK → `usuarios.id_usuario`).
  - `observacion` (VARCHAR(200), NULL).
- **Restricciones:** `CONSTRAINT chk_mermas_cantidad CHECK (cantidad > 0)`.

### 2.14. Tabla `movimientos_inventario` (Kardex)
- **Propósito:** Libro diario inmutable de todos los movimientos físicos de mercadería.
- **Columnas:**
  - `id_movimiento` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `tipo` (ENUM('Entrada', 'Salida', 'Merma', 'Ajuste', 'Stock inicial'), NOT NULL).
  - `id_producto` (INT, NOT NULL, FK → `productos.id_producto`).
  - `cantidad` (DECIMAL(12,2), NOT NULL).
  - `stock_resultante` (DECIMAL(12,2), NOT NULL).
  - `fecha` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP).
  - `motivo` (VARCHAR(200), NULL).
  - `referencia_tipo` (VARCHAR(20), NULL).
  - `referencia_id` (INT, NULL).
  - `id_usuario` (INT, NULL, FK → `usuarios.id_usuario`).
  - `id_lote` (INT, NULL, FK → `lotes.id_lote`).

### 2.15. Tabla `conteos`
- **Propósito:** Cabecera de auditorías de inventario físico (variable dependiente IRA).
- **Columnas:**
  - `id_conteo` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `tipo` (ENUM('Completo', 'Parcial'), NOT NULL).
  - `estado` (ENUM('Abierto', 'Cerrado'), NOT NULL, DEFAULT 'Abierto').
  - `fecha_corte` (TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP).
  - `fecha_cierre` (TIMESTAMP, NULL, DEFAULT NULL).
  - `id_usuario` (INT, NOT NULL, FK → `usuarios.id_usuario`).
  - `observacion` (VARCHAR(200), NULL).

### 2.16. Tabla `detalle_conteos`
- **Propósito:** Registro ítem por ítem del stock lógico congelado vs stock físico contado.
- **Columnas:**
  - `id_detalle_conteo` (INT, NOT NULL, AUTO_INCREMENT, PK).
  - `id_conteo` (INT, NOT NULL, FK → `conteos.id_conteo` ON DELETE CASCADE).
  - `id_producto` (INT, NOT NULL, FK → `productos.id_producto`).
  - `stock_logico` (DECIMAL(12,2), NOT NULL): Stock del sistema congelado a la fecha de corte.
  - `stock_fisico` (DECIMAL(12,2), NULL): Unidades contadas físicamente en tienda.
  - `diferencia` (DECIMAL(12,2), GENERATED ALWAYS AS (stock_fisico - stock_logico) STORED).
  - `exacto` (TINYINT(1), GENERATED ALWAYS AS (CASE WHEN stock_fisico IS NULL THEN NULL WHEN stock_fisico = stock_logico THEN 1 ELSE 0 END) STORED).
  - `movimiento_posterior` (TINYINT(1), NOT NULL, DEFAULT 0).
- **Restricciones:**
  - `UNIQUE KEY uq_conteo_producto (id_conteo, id_producto)`.
  - `CONSTRAINT chk_dconteo_fisico CHECK (stock_fisico IS NULL OR stock_fisico >= 0)`.

---

## 3. Mapeo Explícito de Datos Clave de la Investigación

La siguiente matriz documenta la ubicación exacta de los campos que sustentan la investigación:

| Concepto de tesis | Tabla destino | Columna(s) | Tipo de dato | Regla / Observación |
| :--- | :--- | :--- | :--- | :--- |
| **Identificación de Producto** | `productos` | `id_producto`, `codigo_barras`, `nombre` | INT, VARCHAR, VARCHAR | `codigo_barras` único para captura rápida con lector |
| **Condición de Perecible** | `productos` | `es_perecible` | TINYINT(1) | `1` = Requiere lote y caducidad; `0` = No perecible |
| **Stock del Sistema** | `productos` | `stock_actual` | DECIMAL(12,2) | Gobernado por triggers; protegido por `CHECK >= 0` |
| **Costo de Compra (Histórico)** | `productos` | `precio_compra` | DECIMAL(12,2) | Último precio de compra registrado |
| **Costo Congelado de Estudio** | `productos` | `costo_estudio` | DECIMAL(12,2) | Prioritario para valorización de inventario y mermas |
| **Lote y Caducidad** | `lotes` | `id_lote`, `fecha_caducidad`, `cantidad_disponible` | INT, DATE, DECIMAL(12,2) | Creado al comprar perecibles; descuenta por FEFO |
| **Entradas de Mercadería** | `detalle_compras` | `cantidad`, `precio_unitario`, `fecha_caducidad` | DECIMAL, DECIMAL, DATE | Dispara `trg_after_insert_detalle_compra` |
| **Salidas de Mercadería** | `detalle_ventas` | `cantidad`, `precio_unitario` | DECIMAL, DECIMAL | Dispara `trg_after_insert_detalle_venta` con FEFO |
| **Verificación Física (IRA)** | `detalle_conteos` | `stock_logico`, `stock_fisico`, `exacto` | DECIMAL, DECIMAL, TINYINT(1) | Calculado automáticamente: `exacto = 1` si coinciden |
| **Pérdida por Vencimiento (IPP)**| `mermas` | `cantidad`, `costo_unitario`, `perdida`, `motivo` | DECIMAL, DECIMAL, DECIMAL, ENUM | Motivo `'Caducidad'` genera el numerador del IPP |
| **Auditoría de Usuario** | `movimientos_inventario`, `compras`, `ventas`, `conteos`, `mermas` | `id_usuario`, `id_usuario_cajero` | INT (FK → `usuarios`) | Identifica quién realizó cada transacción física |

---

## 4. Vistas y Procedimientos Almacenados Creados

### 4.1. Vistas Analíticas
1. `v_lotes_estado`: Clasifica cada lote activo con stock en `Vencido`, `Por vencer` o `Vigente` usando `fn_hoy_lima()` y `configuracion.umbral_alerta_dias`.
2. `v_inconsistencias_lotes`: Alerta técnica de control de calidad; lista productos perecibles cuyo `stock_actual` difiere de la suma de `cantidad_disponible` de sus lotes.
3. `v_mermas_caducidad`: Consolida el histórico de pérdidas por productos caducados (numerador del indicador IPP).
4. `v_inventario_valorizado`: Calcula el inventario valorizado por producto considerando `COALESCE(costo_estudio, precio_compra)` (denominador del indicador IPP).
5. `v_conteo_resumen`: Calcula el porcentaje de exactitud del registro de inventario ($IRA = 100 \times \text{ítems exactos} / \text{ítems auditados}$) por cada sesión de conteo.

### 4.2. Procedimientos Almacenados
1. `sp_stock_inicial(p_id_producto, p_cantidad, p_id_usuario, p_fecha_caducidad)`: Permite la carga controlada del stock inicial físico al inicio del post-test, creando lotes si el producto es perecible y registrando el kardex correspondiente.
2. `sp_abrir_conteo(p_tipo, p_id_usuario, p_id_categoria, p_observacion)`: Congela atómicamente el stock lógico de los productos activos a la hora de corte.
3. `sp_cerrar_conteo(p_id_conteo)`: Valida que todos los ítems hayan sido contados, identifica movimientos posteriores al corte y devuelve el valor oficial de $IRA$.

---

## 5. Triggers de Base de Datos y Lógica de Negocio

1. `trg_after_insert_detalle_compra`: Incrementa `stock_actual` en `productos`, crea el lote en `lotes` si `es_perecible = 1` (validando que `fecha_caducidad >= fn_hoy_lima()`) y genera un movimiento de `'Entrada'` en `movimientos_inventario` asociando usuario y lote.
2. `trg_after_insert_detalle_venta`: Verifica disponibilidad de stock; si `es_perecible = 1`, valida que haya suficiente stock vigente (`fecha_caducidad >= fn_hoy_lima()`) e itera sobre los lotes ordenados por fecha de expiración ascendente (algoritmo FEFO), descontando de cada lote y generando movimientos de `'Salida'` en el kardex. Si el stock no alcanza, arroja `SIGNAL SQLSTATE '45000'`.
3. `trg_before_insert_merma`: Valida que la merma no supere el stock disponible del lote y, si el motivo es `'Caducidad'`, restringe que solo se pueda dar de baja si el lote ya expiró (`fecha_caducidad <= fn_hoy_lima()`). Asigna `costo_unitario` desde `costo_estudio` o el costo del lote.
4. `trg_after_insert_merma`: Descuenta la cantidad del lote, descuenta el `stock_actual` del producto y genera el movimiento de tipo `'Merma'` en `movimientos_inventario`.
