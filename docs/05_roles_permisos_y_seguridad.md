# 05. Seguridad, Roles y Permisos de Acceso

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 12 de noviembre de 2026  
**Mecanismo de seguridad:** Autenticación stateless mediante JSON Web Tokens (JWT) y Control de Acceso Basado en Roles (RBAC)  
**Fuente:** Inspección de `backend/src/auth/`, guards de NestJS, controladores y `frontend/src/routes/`  

---

## 1. Roles del Sistema y Matriz de Permisos (RBAC)

El sistema define formalmente dos roles de usuario en la base de datos (tabla `roles`) y en el código de backend (`RolesGuard`) y frontend (`ProtectedRoute`):

- **Rol 1 — Administrador:** Control total sobre las operaciones comerciales, maestras, analíticas y de auditoría.
- **Rol 2 — Cajero:** Perfil restringido a la atención y venta en el mostrador del punto de venta (POS) y visualización de su propio historial.

### Matriz de Acceso por Funcionalidad y Rol

| Módulo / Funcionalidad | Operación / Endpoint | Administrador (Rol 1) | Cajero (Rol 2) | Evidencia en el código fuente |
| :--- | :--- | :---: | :---: | :--- |
| **Autenticación** | `POST api/auth/login` | Permitido | Permitido | Endpoint público en `backend/src/auth/auth.controller.ts` |
| **Dashboard general** | Visualización de KPIs y flujo de caja | Permitido | Denegado | Ruta protegida en `frontend/src/routes/AppRoutes.tsx` (`allowedRoles={[1]}`) |
| **Catálogo de productos** | Consulta y búsqueda (`GET`) | Permitido | Permitido | `backend/src/productos/productos.controller.ts` (`@UseGuards(JwtAuthGuard)`) |
| **Catálogo de productos** | Creación, edición y baja lógica (`POST`, `PUT`, `DELETE`) | Permitido | Denegado | `@Roles(1)` en `backend/src/productos/productos.controller.ts` |
| **Categorías** | CRUD de categorías | Permitido | Denegado | `@Roles(1)` en `backend/src/categorias/categorias.controller.ts` |
| **Punto de Venta (POS)** | Emisión de ventas (`POST api/ventas`) | Permitido | Permitido | `@UseGuards(JwtAuthGuard)` en `backend/src/ventas/ventas.controller.ts` |
| **Historial de Ventas** | Consulta de transacciones de venta | Permitido | Permitido | `@UseGuards(JwtAuthGuard)` en `backend/src/ventas/ventas.controller.ts` |
| **Compras a Proveedores**| Registro y consulta de compras (`api/compras`) | Permitido | Denegado | `@Roles(1)` en `backend/src/compras/compras.controller.ts` |
| **Proveedores** | CRUD de proveedores (`api/proveedores`) | Permitido | Denegado | `@Roles(1)` en `backend/src/proveedores/proveedores.controller.ts` |
| **Usuarios del sistema** | CRUD de usuarios (`api/usuarios`) | Permitido | Denegado | `@Roles(1)` en `backend/src/usuarios/usuarios.controller.ts` |
| **Lotes y Vencimientos** | Monitor de vencimientos y umbral (`api/lotes`) | Permitido | Denegado | `@Roles(1)` en `backend/src/lotes/lotes.controller.ts` |
| **Mermas / Bajas** | Registro y consulta de bajas (`api/mermas`) | Permitido | Denegado | `@Roles(1)` en `backend/src/mermas/mermas.controller.ts` |
| **Conteo Físico (IRA)** | Apertura, registro y cierre de conteo (`api/conteos`) | Permitido | Denegado | `@Roles(1)` en `backend/src/conteos/conteos.controller.ts` |
| **Kardex de Inventario**| Consulta de movimientos (`api/kardex`) | Permitido | Denegado | `@Roles(1)` en `backend/src/kardex/kardex.controller.ts` |
| **Reportes Analíticos** | Reportes de tesis e inventario (`api/reportes`) | Permitido | Denegado | `@Roles(1)` en `backend/src/reportes/reportes.controller.ts` |
| **Ajustes del Sistema** | Parámetros de umbral de alerta | Permitido | Denegado | Ruta protegida en `frontend/src/routes/AppRoutes.tsx` (`allowedRoles={[1]}`) |

---

## 2. Autenticación y Ciclo de Vida de Sesión

1. **Mecanismo:** Autenticación basada en tokens JWT firmados criptográficamente mediante algoritmo HMAC SHA-256.
2. **Generación del Token:** En `backend/src/auth/auth.service.ts` (`login()`), tras validar credenciales con `bcrypt`, se firma una carga útil (payload) que contiene:
   - `sub`: Identificador numérico del usuario (`id_usuario`).
   - `usuario`: Nombre de usuario único.
   - `id_rol`: Identificador del perfil asignado (`1` o `2`).
3. **Expiración y Renovación:**
   - La validez del token se define en la variable `JWT_EXPIRES_IN` (predeterminado: `8h` en `.env.example`).
   - No existe mecanismo de Refresh Token en base de datos (`NO ENCONTRADO`). Al expirar el token, el usuario debe reautenticarse.
4. **Almacenamiento en Cliente:**
   - El token se guarda en el almacenamiento local del navegador (`localStorage.getItem('access_token')`) mediante `frontend/src/context/AuthContext.tsx`.
5. **Interceptores de Transporte:**
   - El cliente HTTP en `frontend/src/services/axiosClient.ts` inyecta automáticamente el encabezado:
     ```http
     Authorization: Bearer <access_token>
     ```
   - Si el backend retorna un código de estado `401 Unauthorized` (token expirado o inválido), el interceptor de Axios purga `localStorage` y redirige inmediatamente al usuario a `/login`.

---

## 3. Almacenamiento y Protección de Contraseñas

- **Algoritmo Criptográfico:** `bcrypt` (librería `bcrypt ^6.0.0` en `backend/package.json`).
- **Factor de Trabajo (Cost Factor):** Se aplican 10 rondas de salteo criptográfico (`saltRounds = 10`), generando un hash estándar de 60 caracteres (prefijo `$2b$10$...`).
- **Validación en Acceso:** Se ejecuta mediante la función no reversible `bcrypt.compare(password, user.password_hash)` en `backend/src/auth/auth.service.ts`.
- **Protección contra Fuga de Datos:**
  - En los servicios de usuarios (`backend/src/usuarios/usuarios.service.ts`), el campo `password_hash` es eliminado explícitamente (`delete usuario.password_hash`) antes de retornar los objetos al cliente.
  - No se almacenan contraseñas en texto claro ni se exponen en logs del sistema.

---

## 4. Protecciones de Seguridad Observables en el Código

| Vector de Ataque / Riesgo | Mecanismo de Protección Implementado | Evidencia en el Código |
| :--- | :--- | :--- |
| **Inyección SQL (SQLi)** | Uso estricto de consultas parametrizadas mediante TypeORM y MySQL2 (`prepared statements`). En triggers y SPs se utilizan variables fuertemente tipadas y delimitadas. | `backend/src/app.module.ts`, repositorios de TypeORM |
| **Cross-Site Scripting (XSS)** | React escapa por defecto todos los valores intercalados en el árbol JSX antes del renderizado en el DOM, impidiendo la inyección de scripts HTML arbitrarios. | Componentes en `frontend/src/components/` |
| **Cross-Site Request Forgery (CSRF)** | Mitigado por diseño arquitectónico al no emplear cookies de sesión implícitas en el navegador. Las peticiones exigen el encabezado explícito `Authorization: Bearer`. | `frontend/src/services/axiosClient.ts` |
| **Inyección de Parámetros No Deseados** | Validación global con `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` en NestJS, descartando cualquier campo no declarado en los DTOs. | `backend/src/main.ts` |
| **Violación de Integridad de Datos** | Restricciones nativas en base de datos: `CHECK (stock_actual >= 0)`, validación de llaves foráneas y tipos enumerados estrictos en `movimientos_inventario.tipo`. | `database/migrations/001_estudio.sql` |
| **CORS (Cross-Origin Resource Sharing)** | Habilitado mediante `app.enableCors()` en el backend para permitir la comunicación cruzada entre el origen de Vite y NestJS. | `backend/src/main.ts` |
| **Transmisión Cifrada (HTTPS)** | `NO ENCONTRADO` en el repositorio. El servidor opera en HTTP plano en desarrollo local (`http://localhost:3000`). Se requiere la configuración de un proxy inverso con certificado SSL (TLS 1.3) para producción. | — |

---

## 5. Respaldo y Recuperación de Información

- **Respaldos Automatizados:** `NO ENCONTRADO`. No existen scripts de cron, tareas programadas de sistema operativo ni pipelines automatizados de copias de seguridad en el repositorio.
- **Procedimiento de Respaldo Declarado en Scripts:** En la cabecera de `database/migrations/001_estudio.sql` se especifica la directriz operativa de ejecutar respaldos manuales mediante la utilidad nativa de volcado lógico de MySQL (`mysqldump`) o a través de la herramienta gráfica MySQL Workbench (*Server > Data Export*) previo a cualquier modificación estructural.
- **Estrategia de Reversión (Rollback):** El repositorio cuenta con el script formal `database/rollback/001_estudio_rollback.sql`, el cual permite deshacer completamente la migración estructural del estudio, restaurando las tablas, columnas y triggers a su versión pre-migración en caso de contingencia.
