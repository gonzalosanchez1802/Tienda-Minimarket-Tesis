# 01. Arquitectura Lógica y Stack Tecnológico

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 12 de noviembre de 2026  
**Tipo de sistema:** Aplicación web SPA (Single Page Application) desacoplada con backend modular REST  
**Fuente:** Inspección estática de `backend/package.json`, `frontend/package.json`, archivos de configuración y código fuente  

---

## 1. Tabla de Tecnologías y Stack Técnico

La siguiente tabla consolida todas las tecnologías identificadas en el repositorio, obtenidas estrictamente de los archivos de configuración y manifiestos de dependencias:

| Capa | Tecnología | Versión declarada | Propósito / Uso | Archivo de origen |
| :--- | :--- | :---: | :--- | :--- |
| **Frontend - Core** | React | `^19.2.8` | Biblioteca base para la construcción de interfaces de usuario interactivas | `frontend/package.json` |
| **Frontend - Core** | React DOM | `^19.2.8` | Renderizador de React para el Document Object Model (navegador) | `frontend/package.json` |
| **Frontend - Lenguaje**| TypeScript | `~6.0.2` | Tipado estático y desarrollo estructurado del cliente | `frontend/package.json` |
| **Frontend - Build Tool**| Vite | `^8.2.0` | Servidor de desarrollo ultrarrápido y empaquetador para producción | `frontend/package.json` |
| **Frontend - Enrutamiento**| React Router DOM | `^7.18.2` | Enrutamiento del lado del cliente, navegación declarativa y rutas protegidas | `frontend/package.json` |
| **Frontend - Estilos** | Tailwind CSS | `^3.4.19` | Framework CSS utilitario para diseño responsivo e interfaces adaptables | `frontend/package.json` |
| **Frontend - Estilos** | PostCSS / Autoprefixer | `^8.5.25` / `^10.5.4` | Procesamiento y compatibilidad de hojas de estilo con navegadores | `frontend/package.json` |
| **Frontend - HTTP** | Axios | `^1.19.0` | Cliente HTTP basado en promesas con interceptores de autorización | `frontend/package.json` |
| **Frontend - Gráficos**| Recharts | `^3.10.1` | Renderizado de gráficos interactivos (flujo de caja, distribución de stock) | `frontend/package.json` |
| **Frontend - Notificaciones**| Sonner | `^2.0.7` | Componente visual para retroalimentación y alertas emergentes (toast) | `frontend/package.json` |
| **Frontend - Reportes**| XLSX | `^0.18.5` | Procesamiento y generación de hojas de cálculo Excel (`.xlsx`) en cliente | `frontend/package.json` |
| **Backend - Framework**| NestJS Core/Common | `^11.0.1` | Framework modular de Node.js orientado a arquitectura empresarial | `backend/package.json` |
| **Backend - Servidor** | @nestjs/platform-express | `^11.0.1` | Adaptador HTTP basado en Express para el enrutamiento del backend | `backend/package.json` |
| **Backend - Lenguaje** | TypeScript | `^5.7.3` | Tipado estático estricto para lógica de negocio y contratos de API | `backend/package.json` |
| **Backend - ORM** | TypeORM | `^1.1.0` / `@nestjs/typeorm ^11.0.3` | Mapeo objeto-relacional y ejecución transaccional hacia MySQL | `backend/package.json` |
| **Backend - Driver BD**| MySQL2 | `^3.23.2` | Cliente de conexión nativa de alto rendimiento para MySQL 8.0 | `backend/package.json` |
| **Backend - Configuración**| @nestjs/config / Joi | `^4.0.4` / `^18.2.3` | Gestión de variables de entorno con validación estricta de esquema | `backend/package.json` |
| **Backend - Seguridad**| Passport / @nestjs/passport | `0.7.0` / `11.0.5` | Middleware de autenticación modular | `backend/package.json` |
| **Backend - Seguridad**| Passport JWT / @nestjs/jwt | `4.0.1` / `11.0.2` | Estrategia de autenticación stateless mediante JSON Web Tokens | `backend/package.json` |
| **Backend - Seguridad**| bcrypt | `^6.0.0` | Algoritmo de hashing criptográfico unidireccional para contraseñas | `backend/package.json` |
| **Backend - Validación**| class-validator / class-transformer | `^0.15.1` / `^0.5.1` | Validación declarativa de DTOs con decoradores y transformación de tipos | `backend/package.json` |
| **Base de Datos - Motor**| MySQL Server | `8.0.40` | Motor relacional transaccional InnoDB con triggers, SPs y vistas | `database/tienda_minimarket.sql` |
| **Calidad / Pruebas** | Jest / ts-jest | `^30.0.0` / `^29.2.5` | Framework de pruebas unitarias y de integración para backend | `backend/package.json` |
| **Calidad / Linter** | ESLint | `^9.18.0` (Back) / `^10.8.0` (Front) | Análisis estático de código y aplicación de directrices de estilo | `backend/package.json`, `frontend/package.json` |
| **Calidad / Formato** | Prettier | `^3.4.2` | Formateador consistente de código fuente | `backend/package.json` |
| **Hosting / Despliegue**| Computadora local minimarket | `localhost` (puertos 3000, 5173, 3306) | Computadora física del propio minimarket Mafer (Respuesta N°01 del equipo). No existen servidores de nube ni contenedores Docker en el repositorio. | `docs/tesis/_insumos/03_RESPUESTAS_DEL_EQUIPO.md` |

---

## 2. Arquitectura Lógica del Sistema

El sistema implementa una **arquitectura desacoplada en tres niveles**:
1. **Capa de Presentación (Frontend SPA):** Desarrollada con React 19 y Vite, estructurada por componentes visuales, páginas de navegación y servicios de comunicación asíncrona. La gestión de estado global de sesión y preferencias visuales se resuelve mediante la API nativa `Context` de React (`AuthContext`, `ThemeContext`).
2. **Capa de Negocio y API (Backend NestJS):** Estructurada según el patrón arquitectónico por módulos independientes. Cada módulo encapsula sus **Controladores** (enrutamiento HTTP y control de acceso), **Servicios** (lógica de negocio y orquestación de transacciones) y **DTOs** (validación de carga útil de entrada).
3. **Capa de Persistencia y Reglas de Negocio en Datos (MySQL 8.0):** Implementa el patrón híbrido de datos donde las operaciones críticas de integridad de inventario (actualización de stock, restricción de venta por stock insuficiente, descuento por FEFO en lotes perecibles y registro del kardex) son gobernadas por **Triggers** y **Stored Procedures** transaccionales en MySQL.

```mermaid
flowchart TB
    subgraph Cliente["Capa de Presentación (Frontend SPA - React 19 + Vite)"]
        UI["Vistas de Usuario / Páginas\n(Dashboard, Ventas POS, Compras, Conteos, etc.)"]
        Router["React Router DOM (AppRoutes.tsx)\nGuards de Rutas Protegidas"]
        State["Context API (AuthContext, ThemeContext)"]
        Axios["Cliente HTTP Axios (axiosClient.ts)\nInterceptor JWT Bearer"]
        UI --> Router
        Router --> State
        State --> Axios
    end

    subgraph Servidor["Capa de Aplicación y API REST (Backend - NestJS 11)"]
        MW["Middlewares Globales\n(CORS, ValidationPipe whitelist:true)"]
        AuthG["Guards de Seguridad\n(JwtAuthGuard, RolesGuard)"]
        
        subgraph Modulos["Módulos de Negocio"]
            direction TB
            M_Auth["AuthModule / UsuariosModule"]
            M_Prod["ProductosModule / CategoriasModule"]
            M_Comp["ComprasModule / ProveedoresModule"]
            M_Vent["VentasModule"]
            M_Inv["LotesModule / MermasModule / ConteosModule"]
            M_Rep["KardexModule / ReportesModule"]
        end
        
        TypeORM["TypeORM (autoLoadEntities: true, synchronize: false)\nQueryRunner (Transacciones ACID)"]
        
        Axios -- "HTTP REST (JSON) + Bearer Token" --> MW
        MW --> AuthG
        AuthG --> Modulos
        Modulos --> TypeORM
    end

    subgraph BaseDatos["Capa de Datos (MySQL 8.0.40 - InnoDB)"]
        direction TB
        Tablas["Tablas Maestras y Operacionales\n(productos, compras, ventas, lotes, conteos, etc.)"]
        Triggers["Triggers de Integridad y Kardex\n(trg_after_insert_detalle_compra\ntrg_after_insert_detalle_venta\ntrg_after_insert_merma)"]
        SP["Procedimientos Almacenados\n(sp_stock_inicial, sp_abrir_conteo, sp_cerrar_conteo)"]
        Vistas["Vistas de Consulta Analítica\n(v_lotes_estado, v_inventario_valorizado, v_conteo_resumen)"]
        
        TypeORM -- "SQL nativo / Conexión UTC-5" --> Tablas
        Tablas --> Triggers
        Tablas --> SP
        Tablas --> Vistas
    end
```

---

## 3. Estructura de Carpetas Comentada

Árbol de directorios analizado a 3 niveles de profundidad:

```text
Tienda minimarket/
├── backend/                             # Código fuente y configuración del servidor API NestJS
│   ├── dist/                            # Artefactos transpilados a JavaScript listos para ejecución
│   ├── src/                             # Código fuente TypeScript del backend
│   │   ├── auth/                        # Módulo de autenticación (JWT, Login, Passport, Guards)
│   │   ├── categorias/                  # Módulo de gestión de categorías de productos (CRUD)
│   │   ├── common/                      # Utilidades transversales (fechas Lima UTC-5, parseo de errores MySQL)
│   │   ├── compras/                     # Módulo de compras a proveedores e ingreso de mercadería
│   │   ├── conteos/                     # Módulo de auditoría de inventario físico (apertura, registro, cierre, IRA)
│   │   ├── health/                      # Endpoint de sondeo y estado del servidor (Health Check)
│   │   ├── kardex/                      # Consulta del historial de movimientos de inventario
│   │   ├── lotes/                       # Módulo de trazabilidad de lotes perecibles y umbral de alerta
│   │   ├── mermas/                      # Módulo de registro de bajas y retiros por caducidad (IPP)
│   │   ├── productos/                   # Catálogo maestro de productos, códigos de barra y stock
│   │   ├── proveedores/                 # Módulo de gestión de proveedores
│   │   ├── reportes/                    # Módulo de generación de reportes analíticos para el estudio
│   │   ├── usuarios/                    # Gestión de usuarios del sistema y roles de acceso
│   │   ├── ventas/                      # Módulo de punto de venta (POS) y facturación en mostrador
│   │   ├── app.module.ts                # Módulo raíz que ensambla TypeORM y todos los submódulos
│   │   └── main.ts                      # Punto de entrada de la aplicación, configuración de CORS y pipes
│   ├── test/                            # Configuración de pruebas Jest e2e
│   ├── .env.example                     # Plantilla de variables de entorno para backend
│   ├── nest-cli.json                    # Configuración del CLI de NestJS
│   ├── package.json                     # Declaración de dependencias y scripts de backend
│   └── tsconfig.json                    # Opciones de compilación TypeScript para el backend
├── database/                            # Scripts SQL versionados para MySQL 8.0
│   ├── maintenance/                     # Scripts de mantenimiento (002_limpiar_datos_prueba.sql)
│   ├── migrations/                      # Script de migración estructural principal (001_estudio.sql)
│   ├── rollback/                        # Script de reversión de la migración (001_estudio_rollback.sql)
│   ├── tests/                           # Script de pruebas de humo y validación funcional (003_pruebas_humo.sql)
│   └── tienda_minimarket.sql            # Dump estructural y de datos original del sistema
├── docs/                                # Documentación de contexto y entregables de tesis
│   └── tesis/                           # Documentación formal para la tesis UPN 2026
│       ├── _insumos/                    # Datos oficiales del pre-test en formato CSV (IRA, IPP, TPP)
│       ├── contexto-tecnico.md          # Informe técnico de transferencia y mapeo de variables
│       └── Proyecto de Tesis - Resultados v2.pdf # Documento de proyecto de investigación formal (Resultados v2)
└── frontend/                            # Código fuente de la interfaz de usuario en React
    ├── public/                          # Recursos estáticos servidos directamente (íconos, favicon)
    ├── src/                             # Código fuente TypeScript del cliente web
    │   ├── assets/                      # Imágenes, logotipos y recursos vectoriales
    │   ├── components/                  # Componentes reutilizables organizados por módulo (pos, compras, etc.)
    │   ├── context/                     # Contextos globales de React (AuthContext, ThemeContext)
    │   ├── hooks/                       # Custom hooks para encapsulación de lógica (useAuth, useTheme)
    │   ├── pages/                       # Vistas completas asociadas a las rutas del sistema
    │   ├── routes/                      # Definición de enrutador React Router y protección de rutas
    │   ├── services/                    # Clientes de API desacoplados para llamadas Axios
    │   ├── types/                       # Interfaces y tipos TypeScript compartidos del frontend
    │   ├── utils/                       # Funciones utilitarias (exportarExcel.ts, generarTicketVenta.ts)
    │   ├── App.tsx                      # Componente contenedor de la aplicación
    │   ├── index.css                    # Estilos globales y directivas de Tailwind CSS
    │   └── main.tsx                     # Punto de entrada del cliente y montaje de React en el DOM
    ├── package.json                     # Declaración de dependencias y scripts del frontend
    ├── tailwind.config.js               # Configuración de paleta de colores y temas de Tailwind
    └── vite.config.ts                   # Configuración del compilador y plugins de Vite
```

---

## 4. Integraciones Externas

| Integración | Estado | Evidencia en el código fuente |
| :--- | :---: | :--- |
| **Búsqueda rápida por código interno (1 a 200)** | **Implementado** | Entrada directa por teclado. En backend existe la ruta `GET api/productos/codigo-barras/:codigo` (`backend/src/productos/productos.controller.ts`), utilizada para búsqueda inmediata por el código interno del producto (números 1 a 200, correspondientes a los ítems del censo del pre-test). En frontend, los inputs de búsqueda en `frontend/src/components/pos/BuscadorProducto.tsx` y `frontend/src/components/compras/BuscadorProductoCompra.tsx` capturan eventos de entrada continua y búsqueda automática al presionar `Enter`. No se requiere ni se prevé el uso de lector de códigos de barras físico ni códigos EAN comerciales. |
| **Impresora térmica de tickets** | **Implementado** | En frontend se implementa `frontend/src/utils/generarTicketVenta.ts`, que formatea un ticket de texto monoespaciado apto para impresoras térmicas de 58 mm / 80 mm y abre el cuadro de diálogo nativo de impresión del navegador (`window.print()`). |
| **Exportación a hojas de cálculo (Excel)** | **Implementado** | Integración cliente mediante la librería `xlsx`. Archivo `frontend/src/utils/exportarExcel.ts` que permite exportar listados de productos, ventas, kardex y reportes analíticos a formato binario `.xlsx`. |
| **Facturación electrónica (SUNAT)** | `NO ENCONTRADO` | El sistema no emite comprobantes electrónicos tributarios (Boletas/Facturas XML firmadas). Opera con comprobante interno tipo "Nota de Venta" (`tipo_comprobante: 'Nota'` en `database/tienda_minimarket.sql`). |
| **Pasarelas de pago digitales (POS tarjeta / Yape / Plin)** | `NO ENCONTRADO` | No existen SDKs ni webhooks de pasarelas de pago (Niubiz, Culqi, Stripe). Las ventas se asumen en efectivo de mostrador. |
| **Servidor de correo electrónico (SMTP)** | `NO ENCONTRADO` | No existe integración de envío de correos (Nodemailer, SendGrid, etc.). |
| **Servicios de almacenamiento en la nube (S3, Cloudinary)** | `NO ENCONTRADO` | No existe carga de imágenes de productos ni persistencia en la nube. |

---

## 5. Variables de Entorno

De conformidad con las normas de seguridad del proyecto, no se transcriben valores confidenciales. Se documenta el catálogo de variables requeridas y su función:

### 5.1. Backend (`backend/.env` / `backend/.env.example`)
- `PORT`: Puerto TCP de escucha para el servidor HTTP de NestJS (predeterminado: `3000`).
- `NODE_ENV`: Entorno de ejecución (`development`, `production` o `test`). Controla el nivel de logging de TypeORM.
- `DB_HOST`: Nombre de dominio o dirección IP del servidor MySQL (ej. `localhost`).
- `DB_PORT`: Puerto de conexión a la base de datos MySQL (predeterminado: `3306`).
- `DB_USERNAME`: Nombre del usuario de conexión a MySQL.
- `DB_PASSWORD`: Contraseña del usuario de conexión a MySQL.
- `DB_DATABASE`: Nombre de la base de datos relacional asignada (`tienda_minimarket`).
- `JWT_SECRET`: Cadena criptográfica utilizada para la firma simétrica y verificación de tokens JWT.
- `JWT_EXPIRES_IN`: Tiempo de validez del token de sesión (predeterminado: `8h`).

### 5.2. Frontend (`frontend/.env` / configuración de Vite)
- `VITE_API_URL`: Dirección URL base del backend NestJS para las peticiones HTTP del cliente Axios (referenciada en `frontend/src/services/axiosClient.ts`, predeterminada: `http://localhost:3000`).
