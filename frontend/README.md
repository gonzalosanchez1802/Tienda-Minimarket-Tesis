# Frontend — Aplicación Web Minimarket Mafer

Interfaz de usuario desarrollada con [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/) y [Tailwind CSS](https://tailwindcss.com/).

## 📱 Módulos y Vistas

- **`DashboardPage.tsx`:** Panel resumen de ventas, valorización de inventario e indicadores clave.
- **`ProductosPage.tsx`:** Catálogo y administración de productos e inventario.
- **`VencimientosPage.tsx`:** Semáforo de productos próximos a vencer y vencidos.
- **`ConteosPage.tsx`:** Auditoría de inventario físico y exactitud de registro (IRA).
- **`KardexPage.tsx`:** Trazabilidad de movimientos de inventario por producto y fecha.
- **`ReportesPage.tsx`:** Reportes e indicadores de inventario y exportación a Excel.
- **`VentasPage.tsx`:** Punto de venta interactivo (POS) para atención rápida.
- **`ComprasPage.tsx`:** Registro de compras de mercadería e ingreso de lotes con caducidad.
- **`UsuariosPage.tsx` / `ProveedoresPage.tsx`:** Administración de usuarios y proveedores.
- **`AjustesPage.tsx`:** Configuración del umbral de alerta de caducidad y modo oscuro.

## 🚀 Puesta en Marcha

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar variables de entorno:
   Copiar `.env.example` a `.env` (definir `VITE_API_URL=http://localhost:3000`).
3. Iniciar servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Compilar para producción:
   ```bash
   npm run build
   ```

Consulta el [`README.md`](../README.md) en la raíz del proyecto para ver las instrucciones completas de instalación.
