# 🗺️ Hoja de Ruta: De Hackathon MVP a Producción (Tesa)

Este documento distribuye las tareas pendientes organizadas por **Áreas de Trabajo** para facilitar la asignación entre los miembros del equipo de desarrollo.

---

## 🔒 1. Área: Seguridad y Configuración

_Responsable de las políticas de acceso, infraestructura básica y credenciales._

- [x] **Configuración de Variables de Entorno (`.env`):** Migrar todas las claves privadas (Gemini, Supabase, Admin Token) a variables de entorno.
- [x] **Cambio de Repositorio Remoto:** Apuntar la app al repositorio definitivo de GitHub.
- [x] **Saneamiento de Seguridad en Docs:** Remover credenciales en texto plano del `README.md`.
- [ ] **Autenticación del Administrador (NextAuth / Auth.js):**
  - Diseñar y agregar los modelos necesarios (`User`, `Account`, `Session`) en `schema.prisma`.
  - Configurar el proveedor local de NextAuth en `apps/web`.
  - Proteger las rutas del panel `/admin` y los endpoints `/api/admin/*` mediante Next.js Middleware.
  - Maquetar la interfaz del formulario de Login de administración.

---

## 🎛️ 2. Área: Backend y Base de Datos

_Responsable de las APIs, integración con servicios (IA, Storage) y lógica de negocio._

- [x] **Refactorización de APIs para usar `.env`:** Adecuar las utilidades de almacenamiento y moderación por IA para consumir variables del entorno de manera segura.
- [ ] **Validación de Payloads (Zod):**
  - Implementar esquemas de validación estricta para todos los endpoints públicos y privados (evitar inyección de datos basura).
- [ ] **Lógica de Priorización Automática:**
  - Implementar en el backend la fórmula matemática que calcule el score de prioridad combinando severidad visual (reportada por Gemini), volumen de votos acumulados y antigüedad del reporte.
- [ ] **Geolocalización por Barrios y Zonas:**
  - Integrar un archivo GeoJSON de los polígonos de los barrios de la ciudad.
  - Implementar una utilidad geométrica (en Node.js o PostgreSQL) para determinar automáticamente el barrio correspondiente a una coordenada `(lat, lng)` y almacenarlo en la base de datos al crear la denuncia.
- [ ] **APIs de Métricas:**
  - Crear los endpoints que procesen estadísticas agregadas para el panel de administración (tiempos de resolución, densidad de reportes por barrio, tasa de deduplicación).

---

## 🎨 3. Área: Frontend (UI/UX)

_Responsable de la interfaz móvil (ciudadano) y web (administrador), consistencia visual e interactividad._

- [ ] **Arquitectura de Componentes:**
  - Refactorizar componentes visuales en `packages/ui` y vistas en `apps/web` separando la lógica de la presentación (Container-Presentational).
- [ ] **Percepción de Carga y Optimización:**
  - Implementar Skeletons para las listas de carga y para el mapa interactivo.
  - Validar la compresión de imágenes en el cliente antes de la subida para ahorrar ancho de banda móvil.
- [ ] **Visualización de Zonas y Prioridades:**
  - Agregar badges de prioridad (Alta, Media, Baja) y el barrio correspondiente en el listado y detalle de las denuncias.
- [ ] **Dashboard de Métricas:**
  - Implementar gráficos interactivos (ej. Tremor o Recharts) en el panel `/admin` para visualizar los datos estadísticos expuestos por la API de métricas.

---

## 🧪 4. Área: QA y Pruebas (Calidad de Software)

_Responsable de la confiabilidad, prevención de regresiones y automatización de pruebas._

- [x] **Setup del Entorno de Pruebas:**
  - [x] Instalar y configurar **Vitest** en el monorepo para tests unitarios.
  - [x] Instalar y configurar **Playwright** para tests de integración y End-to-End (E2E).
- [x] **Pruebas sobre el Pipeline Crítico:**
  - [x] Escribir tests unitarios para comprobar la lógica de moderación de Gemini.
  - [x] Escribir tests unitarios para verificar el algoritmo de prioridad del siniestro.
  - [x] Escribir tests E2E que validen todo el flujo: _Ciudadano reporta -> IA analiza e identifica si es duplicado -> Si no lo es, se publica -> Admin cambia de estado a resuelto_.
