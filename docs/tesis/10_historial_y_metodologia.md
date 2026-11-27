# 10. Historial de Control de Versiones y Metodología

**Sistema:** Sistema Web de Gestión de Inventario — Minimarket Mafer, Collique, Lima  
**Fecha de documento:** 21 de noviembre de 2026 (Ronda 4 — Corrección RF06 y Cierre Documental)  
**Repositorio remoto:** `https://github.com/gonzalosanchez1802/Tienda-Minimarket-Tesis.git`  
**Rama principal:** `main`  
**Referencia documental:** `Proyecto de Tesis - Resultados v2.pdf`  
**Fuente:** Inspección directa del árbol de objetos y bitácora de Git (`git log`, `git branch`, `git status`)  

---

## 1. Resumen del Historial de Git

| Métrica / Parámetro | Dato Observado en el Repositorio |
| :--- | :--- |
| **Número total de commits registrados** | 2 commits formales en historial |
| **Fecha del primer commit** | 10 de noviembre de 2026, 19:12:37 -05:00 |
| **Fecha del último commit registrado** | 10 de noviembre de 2026, 21:56:15 -05:00 |
| **Autor registrado** | `gonzalosanchez1802` (`gonzalosanchez1802@gmail.com`) |
| **Ramas activas** | 1 única rama: `main` (rastreada contra `origin/main`) |
| **Etiquetas / Releases (`tags`)** | `NO ENCONTRADO` (0 etiquetas registradas) |

---

## 2. Cronología de Hitos del Repositorio

El historial de Git documenta la evolución del proyecto en los siguientes hitos verificables:

```mermaid
timeline
    title Cronología de Evolución del Repositorio
    2026-11-10 19:12 : Commit 48a60d8\n"Primera version del sistema"\nCarga inicial de backend, frontend y esquema SQL base
    2026-11-10 21:56 : Commit 124904c\n"Agrega documentacion de tesis y migraciones SQL"\nIncorporación de 001_estudio.sql, contexto-tecnico.md y PDF de tesis
    2026-11-11 / 2026-11-12 : Modificaciones en Workspace (Working Tree)\nImplementación de módulos conteos, lotes, mermas, kardex, reportes y catálogo pre-test
```

### Detalle de Commits Registrados:

1. **Commit `48a60d8` — 10 de noviembre de 2026 (19:12:37 -05:00)**
   - **Mensaje:** `"Primera version del sistema"`
   - **Autor:** `gonzalosanchez1802`
   - **Alcance:** Carga del código base del sistema: backend en NestJS con módulos originales (`auth`, `usuarios`, `productos`, `compras`, `ventas`, `proveedores`, `health`), frontend en React 19 + Tailwind con vistas de POS, compras y administración, y el dump de base de datos inicial `database/tienda_minimarket.sql` (11 tablas originales).
2. **Commit `124904c` — 10 de noviembre de 2026 (21:56:15 -05:00)**
   - **Mensaje:** `"Agrega documentacion de tesis y migraciones SQL"`
   - **Autor:** `gonzalosanchez1802`
   - **Alcance:** Incorporación de insumos metodológicos de investigación: `docs/tesis/contexto-tecnico.md`, scripts de base de datos en `database/` (`001_estudio.sql`, `001_estudio_rollback.sql`, `002_limpiar_datos_prueba.sql`, `003_pruebas_humo.sql`).

---

## 3. Relación entre el Historial de Git y el Cronograma de la Tesis

> [!NOTE]
> **Declaración confirmada sobre el cronograma y el repositorio:**  
> Las fechas del cronograma de la investigación (pre-test del 17 de agosto al 17 de septiembre de 2026; marcha blanca del 18 de septiembre al 3 de octubre de 2026; y post-test del 4 de octubre al 4 de noviembre de 2026) provienen del diseño metodológico formal aprobado en el `Proyecto de Tesis - Resultados v2.pdf`.  
> Respecto a la puesta en marcha, el **sistema fue instalado y la capacitación realizada el 03/10/2026**. La marcha blanca declarada en el cronograma (18/09 al 03/10/2026) no se ejecutó con el sistema instalado; el soporte durante el post-test fue presencial e inmediato. El indicador se denomina **CPM (capacitación y puesta en marcha)**. No hubo uso del sistema antes del 03/10/2026.  
> Respecto al registro en Git, según confirmó oficialmente el equipo de desarrollo, el desarrollo del sistema comenzó aproximadamente a fines de julio de 2026 y no se usaba control de versiones; por este motivo, el primer commit formal figura con fecha del 10 de noviembre de 2026. Ambos hechos son objetivos: el proceso constructivo se inició en julio conforme al calendario del proyecto, mientras que la adopción de Git se formalizó con posterioridad. Esta aclaración responde a las Preguntas N° 16 y 20 de [13_preguntas_para_el_equipo.md](file:///d:/Paginas%20webs/Tienda%20minimarket/docs/tesis/13_preguntas_para_el_equipo.md).

---

## 4. Estado Actual del Árbol de Trabajo (`git status`) y Archivos sin Commit

Al ejecutar `git status -s` en el entorno local, se identifican las siguientes modificaciones pendientes de confirmación, correspondientes a los módulos nucleares de soporte a las variables de la tesis:

### 4.1. Archivos Modificados (`M`)
* **Backend:** `app.module.ts`, `compras/compras.controller.ts`, `compras/compras.service.ts`, `productos/entities/producto.entity.ts`, `productos/productos.service.ts`, `ventas/ventas.controller.ts`, `ventas/ventas.service.ts`.
* **Frontend:** `AdminLayout.tsx`, `AppRoutes.tsx`, `ProductosPage.tsx` (agregada columna P. Compra), `ComprasPage.tsx`, `VentasPage.tsx`, `BuscadorProducto.tsx`, `ProductoFormModal.tsx`, `DashboardPage.tsx`, tipos compartidos (`producto.types.ts`, `compra.types.ts`, `venta.types.ts`).

### 4.2. Módulos y Archivos sin Rastrear (`Untracked ??`)
* **Backend — Módulos del estudio:**
  - `backend/src/categorias/` (Catálogo formal de 8 categorías)
  - `backend/src/conteos/` (Módulo para auditoría física e indicador IRA)
  - `backend/src/lotes/` (Módulo de control de caducidad y semáforo)
  - `backend/src/mermas/` (Módulo de retiro por vencimiento e indicador IPP)
  - `backend/src/kardex/` (Libro de movimientos inmutable)
  - `backend/src/reportes/` (Reportes analíticos de tesis y operaciones diarias)
  - `backend/src/common/` (Paginación, filtros y utilidades de backend)
* **Frontend — Vistas y servicios del estudio:**
  - `frontend/src/pages/ConteosPage.tsx`, `KardexPage.tsx`, `ReportesPage.tsx`, `VencimientosPage.tsx`
  - `frontend/src/services/` (`conteoService.ts`, `kardexService.ts`, `loteService.ts`, `mermaService.ts`, `reportesService.ts`, `categoriaService.ts`)
  - `frontend/src/types/` (`conteo.types.ts`, `kardex.types.ts`, `lote.types.ts`, `merma.types.ts`, `reportes.types.ts`, `categoria.types.ts`)
  - `frontend/src/components/mermas/`
* **Mantenimiento y Documentación de Tesis:**
  - `database/maintenance/004_cargar_catalogo_pretest_200.sql`
  - `docs/tesis/` (Documentos técnicos del `00` al `14`, `_insumos/`, `_verificacion/`, `_progreso.md`)

---

## 5. Higiene del Repositorio y Comandos Propuestos para Commit y Etiquetado (`Tag`)

### 5.1. Reglas Propuestas para `.gitignore` (Exclusión de Volcados y Respaldos)
Los archivos de volcado de base de datos (`.sql`) y las copias de respaldo de versiones anteriores contienen datos de desarrollo y copias redundantes que **no deben subirse al repositorio remoto en GitHub**. Se propone incorporar las siguientes directivas en `.gitignore`:

```gitignore
# Exclusión de volcados de base de datos de desarrollo
docs/tesis/_verificacion/respaldo*.sql

# Exclusión de copias de respaldo de documentación
docs/tesis/_v*_respaldo/
```

### 5.2. Comandos de Preparación y Confirmación (`git add` Explícito)

> [!IMPORTANT]
> **Instrucción de gobernanza:** De acuerdo con las reglas de trabajo, el asistente **no ejecuta commits ni genera etiquetas en Git**. Los siguientes comandos han sido preparados con rutas explícitas para que el equipo de desarrollo los revise y ejecute en su terminal, evitando incluir volcados ni respaldos:

```bash
# 1. Verificar el estado previo del árbol de trabajo
git status -s

# 2. Agregar explícitamente el código fuente, migraciones y documentación técnica limpia
git add backend/src/
git add frontend/src/
git add database/migrations/ database/tests/ database/rollback/ database/maintenance/004_cargar_catalogo_pretest_200.sql
git add docs/tesis/*.md
git add docs/tesis/_insumos/
git add docs/tesis/_verificacion/004_cargar_catalogo_200_v2.sql
git add docs/tesis/_verificacion/categorias_propuestas.csv
git add docs/tesis/_verificacion/plantilla_crs.csv
git add docs/tesis/_verificacion/clasificacion_perecibles.csv
git add docs/tesis/_verificacion/fix_collation_v_lotes_estado.sql
git add docs/tesis/_verificacion/PENDIENTES_FASE_POSTERIOR.md

# 3. Realizar el commit formal de los módulos del estudio
git commit -m "feat(estudio): incorpora modulos conteos, lotes, mermas, kardex, reportes y documentacion tecnica del sistema"

# 4. Crear la etiqueta formal para fijar la versión evaluada en la tesis
git tag -a v1.0-estudio -m "Version del sistema web evaluada para la intervencion experimental de la tesis (Pre-test / Post-test)"

# 5. Sincronizar con el repositorio remoto en GitHub (cuando el equipo lo autorice)
git push origin main
git push origin v1.0-estudio
```

### ¿Por qué es fundamental crear la etiqueta `v1.0-estudio`?
En el marco de una tesis universitaria de ingeniería con diseño cuasi o pre-experimental, el **principio de reproducibilidad científica** exige que la Variable Independiente ($X$, el software web) quede perfectamente fijada en el tiempo. La creación del tag `v1.0-estudio` congela el estado exacto del código fuente con un identificador inmutable, garantizando que el jurado o auditor pueda auditar exactamente la misma versión del software que fue evaluada empíricamente en el minimarket Mafer.
