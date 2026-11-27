# Backend — API REST del Sistema Web Minimarket Mafer

Servicio backend desarrollado con [NestJS](https://nestjs.com/) y [TypeORM](https://typeorm.io/) sobre base de datos MySQL 8.0.

## 📋 Módulos Principales

- **`auth/`:** Autenticación con Passport JWT, guards de roles (`JwtAuthGuard`, `RolesGuard`) y decoradores `@Roles`.
- **`usuarios/`:** Gestión de usuarios, perfiles y hashing de contraseñas con Bcrypt.
- **`productos/`:** Catálogo de productos, stock físico y costo de estudio.
- **`compras/`:** Registro de compras con desglose de lotes y fechas de caducidad.
- **`ventas/`:** Punto de venta (POS) y emisión de comprobantes.
- **`lotes/`:** Control y semaforización de caducidad (`v_lotes_estado`).
- **`mermas/`:** Registro de retiros por caducidad o deterioro.
- **`conteos/`:** Módulo de auditoría de inventario físico y cálculo de exactitud (IRA).
- **`kardex/`:** Libro de movimientos inmutable de entradas y salidas.
- **`reportes/`:** Indicadores operativos y valorización de inventario.

## 🚀 Puesta en Marcha

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar variables de entorno:
   Copiar `.env.example` a `.env` y configurar credenciales de MySQL y clave secreta JWT.
3. Ejecutar en desarrollo:
   ```bash
   npm run start:dev
   ```
4. Compilar para producción:
   ```bash
   npm run build
   ```

Consulta el [`README.md`](../README.md) en la raíz del proyecto para ver las instrucciones completas de instalación y base de datos.
