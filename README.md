# Sistema Web de Gestión de Inventarios — Minimarket Mafer

Sistema integral para el control de inventarios, punto de venta (POS), trazabilidad de lotes y fechas de vencimiento, auditoría física (conteos ciegos), control de mermas y generación de reportes operativos y analíticos.

Desarrollado para la optimización de los procesos de almacenamiento, rotación de productos y exactitud de registro en minimarkets.

---

## 🛠️ Stack Tecnológico

- **Backend:** [NestJS](https://nestjs.com/) (Node.js + TypeScript), [TypeORM](https://typeorm.io/), Passport JWT, Bcrypt, Class-Validator, Joi.
- **Frontend:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), Axios, React Router 7, Recharts, Sonner.
- **Base de Datos:** [MySQL 8.0](https://www.mysql.com/) con triggers de actualización atómica, vistas analíticas y zona horaria `-05:00` (Perú / UTC-5).

---

## 📋 Requisitos Previos

Asegúrate de contar con las siguientes herramientas instaladas en tu entorno:

1. **Node.js:** Versión 20.x o 22.x LTS ([Descargar Node.js](https://nodejs.org/)).
2. **npm:** Versión 10.x o superior (incluido con Node.js).
3. **MySQL Server:** Versión 8.0 o superior ([Descargar MySQL](https://dev.mysql.com/downloads/installer/)).
4. **Git:** Para control de versiones ([Descargar Git](https://git-scm.com/)).

---

## 📂 Estructura del Proyecto

```text
├── backend/            # API REST construida con NestJS
│   ├── src/            # Módulos: auth, productos, compras, ventas, lotes, mermas, conteos, kardex, reportes
│   └── .env.example    # Plantilla de variables de entorno del servidor
├── frontend/           # Aplicación cliente construida con React + Vite
│   ├── src/            # Vistas, componentes, hooks, servicios y rutas
│   └── .env.example    # Plantilla de variables de entorno del cliente
├── database/           # Scripts de base de datos MySQL
│   ├── tienda_minimarket.sql  # Esquema base (tablas y triggers originales)
│   ├── migrations/     # Migraciones versionadas (001_estudio, 002_fix_rf06)
│   ├── rollback/       # Scripts de reversión de migraciones
│   ├── seeds/          # Semillero inicial de roles, usuarios y cliente
│   ├── maintenance/    # Scripts de mantenimiento y catálogo
│   └── tests/          # Pruebas de humo transaccionales
└── docs/               # Documentación técnica y especificaciones de arquitectura
```

---

## 🐳 Despliegue Rápido con Docker Compose (Recomendado)

El proyecto cuenta con orquestación completa en contenedores Docker, configurando automáticamente MySQL 8.0 (con su esquema, vistas, triggers y usuarios semilla), la API de NestJS y el cliente React en Nginx:

### 1. Entorno de Producción / Staging (Un solo comando)

```bash
# 1. (Opcional) Copiar y personalizar variables de entorno
Copy-Item .env.docker.example .env    # PowerShell
# cp .env.docker.example .env         # Linux / macOS

# 2. Levantar los contenedores compilados
docker-compose up -d --build
```

* **Frontend:** [http://localhost:8080](http://localhost:8080)
* **Backend Healthcheck:** [http://localhost:3000/api/health](http://localhost:3000/api/health)

---

### 2. Entorno de Desarrollo Local (Con Hot-Reload)

Permite trabajar en el código de backend y frontend con recarga en vivo inmediata:

```bash
docker-compose -f docker-compose.dev.yml up
```

* **Frontend (Vite Dev Server):** [http://localhost:5173](http://localhost:5173)
* **Backend (NestJS Watch Mode):** [http://localhost:3000](http://localhost:3000)

---

### Comandos de Utilidad de Docker

```bash
# Ver estado y salud de los contenedores
docker-compose ps

# Ver registros (logs) en tiempo real
docker-compose logs -f

# Detener los contenedores sin borrar la base de datos
docker-compose down

# Reinicio en limpio (elimina volúmenes y re-ejecuta seeds)
docker-compose down -v
docker-compose up -d --build
```

---

## 🚀 Guía de Instalación y Puesta en Marcha (Modo Tradicional sin Docker)

### 1. Clonar o Descargar el Proyecto

```bash
git clone https://github.com/gonzalosanchez1802/Tienda-Minimarket-Tesis.git
cd Tienda-Minimarket-Tesis
```

---

### 2. Configurar la Base de Datos MySQL

Abre tu cliente de MySQL (MySQL Workbench, HeidiSQL o terminal) y ejecuta las siguientes instrucciones en orden estricto:

#### a) Crear la Base de Datos:
```sql
CREATE DATABASE IF NOT EXISTS tienda_minimarket 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
```

#### b) Ejecutar los Scripts SQL en este Orden:
1. **Esquema Base:** [`database/tienda_minimarket.sql`](database/tienda_minimarket.sql)  
   *Crea las tablas originales: roles, usuarios, clientes, productos, compras, ventas, etc.*
2. **Migración de Módulos:** [`database/migrations/001_estudio.sql`](database/migrations/001_estudio.sql)  
   *Crea tablas de lotes, mermas, conteos, configuración, funciones de fecha y triggers de inventario.*
3. **Parche de Collation:** [`database/migrations/002_fix_rf06_collation_v_lotes_estado.sql`](database/migrations/002_fix_rf06_collation_v_lotes_estado.sql)  
   *Corrige el juego de caracteres de la vista analítica `v_lotes_estado`.*
4. **Semillero Inicial:** [`database/seeds/001_seed_inicial.sql`](database/seeds/001_seed_inicial.sql)  
   *Inserta los roles (Administrador y Cajero), el cliente por defecto y los usuarios iniciales con contraseña encriptada.*

---

### 3. Configurar el Backend

1. Entra a la carpeta `backend`:
   ```bash
   cd backend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Crea tu archivo de entorno a partir de la plantilla:
   ```bash
   # En Windows PowerShell:
   Copy-Item .env.example .env
   # En Linux / macOS / Git Bash:
   cp .env.example .env
   ```
4. Edita el archivo `.env` con las credenciales de tu servidor MySQL:
   ```env
   PORT=3000
   NODE_ENV=development

   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=tu_contraseña_aqui
   DB_DATABASE=tienda_minimarket

   JWT_SECRET=clave_secreta_super_segura_de_al_menos_32_caracteres
   JWT_EXPIRES_IN=8h
   ```

---

### 4. Configurar el Frontend

1. Abre una nueva terminal y navega a la carpeta `frontend`:
   ```bash
   cd frontend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Crea el archivo de entorno del cliente:
   ```bash
   # En Windows PowerShell:
   Copy-Item .env.example .env
   # En Linux / macOS / Git Bash:
   cp .env.example .env
   ```
4. El archivo `frontend/.env` debe contener la URL del backend:
   ```env
   VITE_API_URL=http://localhost:3000
   ```

---

### 5. Iniciar la Aplicación

#### Iniciar el Backend (Terminal 1):
```bash
cd backend
npm run start:dev
```
*El servidor estará escuchando en `http://localhost:3000`.*

#### Iniciar el Frontend (Terminal 2):
```bash
cd frontend
npm run dev
```
*La interfaz web estará disponible en `http://localhost:5173`.*

---

## 🔐 Credenciales de Acceso por Defecto

El semillero inicial (`001_seed_inicial.sql`) genera las siguientes cuentas de prueba:

| Usuario | Contraseña | Rol | Acceso y Permisos |
| :--- | :--- | :---: | :--- |
| **`admin`** | `admin123` | **Administrador** | Acceso total: Dashboard, Inventario, Vencimientos, Conteos, Kardex, Reportes, Compras, Ventas, Usuarios y Ajustes. |
| **`cajero`** | `cajero123` | **Cajero** | Acceso restringido: Punto de Venta (POS) e Historial de Ventas del turno. |

> ⚠️ **Importante:** Por seguridad, cambia estas contraseñas en un entorno de producción desde el módulo **Usuarios**.

---

## 🧪 Verificación y Compilación

Para comprobar que el código compila limpiamente para producción:

```bash
# Compilar Backend
npm --prefix backend run build

# Compilar Frontend
npm --prefix frontend run build
```

---

## 📚 Documentación Técnica

Para consultar las especificaciones detalladas del sistema, revisa el índice en [`docs/`](docs/README.md):
- [Arquitectura Lógica y Stack](docs/01_arquitectura_y_stack.md)
- [Requisitos Funcionales](docs/02_requisitos_funcionales.md)
- [Modelo de Datos y Esquema Relacional](docs/03_modelo_de_datos.md)
- [Módulos y Flujos de Operación](docs/04_modulos_y_flujos.md)
- [Seguridad y Permisos (RBAC)](docs/05_roles_permisos_y_seguridad.md)
- [Protocolo de Despliegue](docs/06_despliegue_y_puesta_en_marcha.md)
- [Pruebas y Calidad de Software](docs/07_pruebas_y_calidad.md)

---

## 📄 Licencia

Este proyecto ha sido desarrollado con fines académicos y de aplicación comercial para el **Minimarket Mafer** (Collique, Comas, Lima, Perú).
