# Documentación Técnica del Sistema Web — Minimarket Mafer

Este directorio reúne las especificaciones técnicas, arquitectura, modelo relacional de datos, seguridad y pruebas de calidad del software.

---

## 📑 Índice de Documentos Técnicos

1. **[01. Arquitectura y Stack Tecnológico](01_arquitectura_y_stack.md)**  
   *Diseño SPA desacoplado, backend modular en NestJS, frontend en React 19 y base de datos relacional MySQL 8.0.*

2. **[02. Requisitos Funcionales y No Funcionales](02_requisitos_funcionales.md)**  
   *Matriz detallada de requisitos (RF01 al RF08), casos de uso, validaciones de negocio y criterios de aceptación.*

3. **[03. Modelo de Datos y Esquema Relacional](03_modelo_de_datos.md)**  
   *Diccionario de datos de las 16 tablas del sistema, llaves foráneas, índices, restricciones y diagramas Entidad-Relación.*

4. **[04. Módulos y Flujos de Operación](04_modulos_y_flujos.md)**  
   *Descripción operativa de inventario, punto de venta (POS), control de lotes con semáforo de vencimientos, auditoría de conteos y kardex.*

5. **[05. Seguridad, Roles y Permisos de Acceso](05_roles_permisos_y_seguridad.md)**  
   *Mecanismo de autenticación mediante tokens JWT, hashing de contraseñas con Bcrypt y matriz de control de acceso basada en roles (RBAC).*

6. **[06. Despliegue y Puesta en Marcha](06_despliegue_y_puesta_en_marcha.md)**  
   *Guía paso a paso para la configuración del entorno, variables de entorno, orden de ejecución de scripts SQL e inicio de servicios.*

7. **[07. Pruebas y Calidad de Software](07_pruebas_y_calidad.md)**  
   *Casos de prueba funcionales (CP-01 a CP-11), resultados de ejecución de endpoints de API REST y validaciones de interfaz.*

---

Para volver a la guía rápida de instalación, consulta el [README principal](../README.md).
