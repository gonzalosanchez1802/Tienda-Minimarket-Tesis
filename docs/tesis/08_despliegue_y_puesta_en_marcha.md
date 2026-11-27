# 08. Despliegue y Puesta en Marcha

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 21 de noviembre de 2026 (Ronda 4 — Corrección RF06 y Cierre Documental)  
**Entorno de operación confirmado:** Computadora física ubicada en el propio minimarket Mafer ejecutando el sistema bajo `localhost` (Respuesta N°01 del equipo de investigación)  
**Fuente:** Manifiestos de dependencias, scripts de `package.json`, esquemas SQL en `database/` y respuestas oficiales del equipo  

---

## 1. Requisitos Previos de Software

Para la instalación y puesta en marcha del sistema en la estación de trabajo del minimarket, el equipo anfitrión debe contar con las siguientes herramientas instaladas localmente:

| Software | Versión Recomendada | Comprobación en Entorno Local | Propósito |
| :--- | :---: | :---: | :--- |
| **Node.js** | `>= 20.0.0` (LTS) | `v22.16.0` detectado | Entorno de ejecución para el backend NestJS y servidor Vite del frontend |
| **npm** | `>= 10.0.0` | `10.9.2` detectado | Gestor de paquetes de dependencias de Node.js |
| **MySQL Server** | `8.0.x` | `8.0.40` detectado | Motor de base de datos relacional local con soporte para triggers, SPs y vistas |
| **Git** | `>= 2.40.0` | `2.47.1` detectado | Sistema de control de versiones del proyecto |
| **Navegador Web** | Moderno (Evergreen) | Chrome / Edge / Firefox | Ejecución de la interfaz de usuario SPA (HTML5, ES2022) |

---

## 2. Pasos de Instalación y Ejecución en la Estación Local

```mermaid
flowchart LR
    A["1. Posicionarse en Carpeta Local"] --> B["2. Cargar Base de Datos MySQL (:3306)"]
    B --> C["3. Iniciar Backend NestJS (:3000)"]
    C --> D["4. Iniciar Frontend Vite (:5173)"]
```

### Paso 1: Posicionarse en el directorio del proyecto
```bash
cd "d:\Paginas webs\Tienda minimarket"
```

### Paso 2: Configuración y migración de la Base de Datos
1. Iniciar el servicio local de MySQL (puerto `3306`).
2. Crear la base de datos y restaurar el esquema original:
   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS tienda_minimarket CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
   mysql -u root -p tienda_minimarket < database/tienda_minimarket.sql
   ```
3. Aplicar las migraciones estructurales del estudio de tesis:
   ```bash
   mysql -u root -p tienda_minimarket < database/migrations/001_estudio.sql
   mysql -u root -p tienda_minimarket < database/migrations/002_fix_rf06_collation_v_lotes_estado.sql
   ```
4. Cargar el catálogo oficial mediante el script definitivo del Anexo N°09:
   ```bash
   mysql -u root -p tienda_minimarket < docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql
   ```

### Paso 3: Configuración y ejecución del Backend (NestJS)
1. Navegar a la carpeta de backend e instalar dependencias:
   ```bash
   cd backend
   npm install
   ```
2. Configurar variables de entorno en `backend/.env`:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=TU_CONTRASEÑA_LOCAL
   DB_DATABASE=tienda_minimarket
   JWT_SECRET=secreto_seguro_para_desarrollo_local_2026
   JWT_EXPIRES_IN=8h
   ```
3. Compilar y arrancar el servidor:
   ```bash
   npm run start:dev
   ```
   *Salida esperada:* Servidor escuchando en `http://localhost:3000/api`.

### Paso 4: Configuración y ejecución del Frontend (React + Vite)
1. En una nueva consola, navegar a la carpeta de frontend e instalar dependencias:
   ```bash
   cd frontend
   npm install
   ```
2. Iniciar el servidor de desarrollo de Vite:
   ```bash
   npm run dev
   ```
   *Salida esperada:* Aplicación web disponible localmente en `http://localhost:5173`.

---

## 3. Despliegue Operativo en Tienda y Recomendaciones de Respaldo

- **Arquitectura de Despliegue Confirmada:** El sistema corre en una computadora física dentro del propio minimarket Mafer bajo `localhost` (Respuesta N°01 del equipo). No existen servidores remotos de aplicaciones ni despliegues en la nube en el repositorio.
- **Fecha de Instalación y Estado de la Puesta en Marcha (Indicador CPM):**  
  > [!IMPORTANT]
  > **Instalación y capacitación (CPM):** Sistema instalado y capacitación realizada el 03/10/2026. La marcha blanca declarada en el cronograma (18/09 al 03/10/2026) no se ejecutó con el sistema instalado; el soporte durante el post-test fue presencial e inmediato. El indicador se denomina **CPM (capacitación y puesta en marcha)**. Criterio: capacitación realizada antes del post-test y sistema instalado y operativo al iniciar el post-test. Estado: `PENDIENTE` hasta que el Anexo N°08 tenga horas, duración, incidencias y fechas de firma. No hubo uso del sistema antes del 03/10/2026.
- **Recomendación Operativa de Respaldo Local (Post-Test):**  
  > [!IMPORTANT]
  > **Nota de ingeniería:** El software no cuenta con una funcionalidad automatizada de respaldos programados en su interfaz ni en el código fuente. Para proteger la información transaccional de los 30 días del post-test frente a posibles fallas de hardware, cortes eléctricos o errores operativos, se **recomienda como procedimiento manual externo** ejecutar respaldos diarios mediante `mysqldump` al finalizar cada jornada laboral:
  > ```bash
  > # Procedimiento de respaldo diario recomendado:
  > mysqldump -u root -p tienda_minimarket > backup_minimarket_$(date +%Y%m%d).sql
  > ```

---

## 4. Manual de Usuario y Guías de Capacitación

- **Manual de Usuario en el Repositorio:** `NO ENCONTRADO`. El repositorio no incluye archivos PDF o Markdown con manuales para el usuario final o guías de operación para el cajero.
- **Acta de Capacitación:** El equipo de investigación confirmó que aún no existe un acta formal redactada en el repositorio; la misma será redactada como **Anexo N°08 de la tesis**, el cual completará el equipo en la tienda física tras la capacitación del personal (Respuesta N°03).

---

## 5. Protocolo de Carga de Datos Iniciales

Para la carga inicial del catálogo maestro de 200 ítems y el stock físico pre-test ($O_1$) previo al post-test ($O_2$):

1. **Vía Automatizada Recomendada:** Ejecutar la propuesta validada [004_cargar_catalogo_200_v2.sql](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql), la cual contiene los 200 productos con su costo de compra unitario real ($S/\ 8,919.84$ valorizado a costo) y stock inicial definitivo de 2,638 unidades conforme al Anexo N°09, salvaguardas contra truncados accidentales y soporte para lotes perecibles (32 lotes, 305 unidades).
2. **Vía Interactiva (Formulario Web):** Registro unitario a través del módulo `/productos` en la interfaz gráfica mediante el modal `ProductoFormModal.tsx`.
