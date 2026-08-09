# Plataforma de denuncias ciudadanas — Especificación de MVP para hackathon

**Versión:** 1.0
**Fecha:** 1 de agosto de 2026
**Tiempo disponible de desarrollo:** 5 horas
**Equipo asumido:** 3 personas trabajando en paralelo

---

## 1. Resumen del producto

Aplicación web mobile-first que permite a cualquier persona, **sin registrarse**, reportar un siniestro urbano (bache, árbol caído, auto abandonado, etc.) subiendo una fotografía junto con su ubicación geográfica.

Las publicaciones son **anónimas** y la comunidad puede **confirmarlas** mediante votos. Un modelo de inteligencia artificial interviene en dos momentos: filtra imágenes indebidas, falsas o fuera de contexto, y detecta si el hecho ya fue reportado, redirigiendo al usuario a la publicación existente en lugar de generar un duplicado.

Un panel de gestión permite al organismo receptor cambiar el estado de cada denuncia (nueva → derivada → en curso → resuelta), cerrando el circuito completo entre ciudadano y administración.

### 1.1 Propuesta de valor

| Problema actual                                  | Respuesta de la plataforma                                 |
| ------------------------------------------------ | ---------------------------------------------------------- |
| Los canales de reclamo exigen registro y trámite | Denuncia en menos de 30 segundos, sin cuenta               |
| Reportes duplicados saturan la gestión           | Detección automática con IA y agregación de confirmaciones |
| Reportes falsos o maliciosos                     | Moderación automática previa a la publicación              |
| El ciudadano no sabe qué pasó con su reclamo     | Estado público y verificable de cada denuncia              |
| No hay dato agregado de prioridad                | Las confirmaciones ordenan la agenda por urgencia real     |

---

## 2. Alcance del MVP

### 2.1 Incluido

1. Carga de denuncia: foto + ubicación automática + categoría sugerida por IA.
2. Moderación automática de la imagen mediante IA.
3. Detección de duplicados mediante IA con redirección a la publicación existente.
4. Feed público en modo lista y en modo mapa.
5. Detalle de denuncia con foto, descripción, dirección y estado.
6. Votación (confirmación) sin registro, con control de unicidad por dispositivo.
7. Panel de gestión con cambio de estado.

### 2.2 Excluido deliberadamente

Registro, login y recuperación de contraseña. Notificaciones push o por correo. Modo offline / PWA instalable. Comentarios. Tests automatizados. Panel de estadísticas. Roles múltiples. Internacionalización. Carga de múltiples fotografías. Edición o eliminación de denuncias por parte del ciudadano.

> **Criterio de recorte:** todo lo que no se vea en la demo de tres minutos, no se construye.

---

## 3. Requerimientos funcionales

| ID    | Requerimiento                                                                             | Prioridad |
| ----- | ----------------------------------------------------------------------------------------- | --------- |
| RF-01 | El usuario puede tomar o seleccionar una fotografía desde el dispositivo                  | Crítica   |
| RF-02 | El sistema captura la ubicación mediante la API de geolocalización del navegador          | Crítica   |
| RF-03 | El usuario puede ajustar el punto en el mapa si la ubicación detectada es imprecisa       | Alta      |
| RF-04 | La IA valida que la imagen corresponda a un siniestro urbano real                         | Crítica   |
| RF-05 | La IA asigna categoría, descripción y severidad de manera automática                      | Crítica   |
| RF-06 | El sistema busca denuncias candidatas por categoría, radio y ventana temporal             | Crítica   |
| RF-07 | La IA determina si la nueva imagen corresponde al mismo hecho ya reportado                | Crítica   |
| RF-08 | Ante un duplicado, el sistema redirige a la publicación existente y suma una confirmación | Crítica   |
| RF-09 | El feed muestra las denuncias en lista y en mapa, con filtros por categoría y estado      | Crítica   |
| RF-10 | El usuario puede confirmar una denuncia una sola vez por dispositivo                      | Alta      |
| RF-11 | El panel de gestión permite modificar el estado de cada denuncia                          | Alta      |
| RF-12 | El sistema advierte cuando la imagen contiene rostros o patentes visibles                 | Media     |

## 4. Requerimientos no funcionales

| ID     | Requerimiento                                                                              |
| ------ | ------------------------------------------------------------------------------------------ |
| RNF-01 | Diseño mobile-first; se optimiza para pantalla de 380 px de ancho                          |
| RNF-02 | La aplicación se sirve exclusivamente sobre HTTPS (requisito de la API de geolocalización) |
| RNF-03 | La imagen se comprime en el cliente antes de subirse (máximo 1600 px de lado mayor)        |
| RNF-04 | El tiempo de respuesta del pipeline de carga no debe superar los 8 segundos                |
| RNF-05 | No se almacena ningún dato identificatorio del denunciante                                 |
| RNF-06 | Los metadatos EXIF de la imagen se eliminan antes del almacenamiento                       |

---

## 5. Arquitectura y stack tecnológico

| Capa                       | Elección                                                              | Fundamento                                                                                     |
| -------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Frontend                   | React + Next.js (App Router) en `apps/web`, desplegado en AWS Amplify | Serverless SSR y API Routes unificadas en un solo despliegue simple                            |
| Backend                    | Next.js Route Handlers (API), integrado en `apps/web`                 | Evita administrar servidores separados y simplifica el pipeline de despliegue                  |
| Base de datos              | PostgreSQL (RDS provisto por la organización de la hackathon)         | Instanciado y listo para usar en el evento                                                     |
| Acceso a Datos (ORM)       | Prisma ORM en `packages/db`                                           | Tipado estricto compartido en el monorepo y migraciones rápidas                                |
| Almacenamiento de imágenes | AWS S3 (Bucket público) o Supabase Storage                            | Rápido y nativo para complementar la arquitectura en la nube de AWS                            |
| Mapa                       | MapLibre GL JS + tiles de OpenFreeMap                                 | Sin clave de API ni tarjeta de crédito                                                         |
| Geolocalización            | `navigator.geolocation` del navegador                                 | Nativo, sin costo                                                                              |
| Geocodificación inversa    | Nominatim (OpenStreetMap)                                             | Gratuito; se cachea el resultado                                                               |
| Inteligencia artificial    | Un único modelo en la nube (Gemini 1.5 Flash)                         | Una sola integración con SDK de Google para resolver moderación, clasificación y deduplicación |

### 5.1 Decisión clave: por qué no Google Maps

Google Maps Platform exige clave de API asociada a una tarjeta de crédito y su cuota gratuita se agota rápido en pruebas. MapLibre con tiles de OpenFreeMap entrega el mismo resultado visual sin fricción administrativa, algo determinante cuando el presupuesto de tiempo es de cinco horas.

### 5.2 Decisión clave: por qué no embeddings vectoriales

La deduplicación por similitud visual clásica exige `pgvector`, un modelo de embeddings y una etapa de indexación. El atajo consiste en filtrar candidatos por SQL (categoría + radio + ventana temporal) y luego someter únicamente ese puñado de imágenes al modelo multimodal preguntando si se trata del mismo hecho. Se ahorra toda la infraestructura vectorial y el resultado es además más explicable frente al jurado.

### 5.3 Decisión clave: por qué no PostGIS

La búsqueda por radio se resuelve con un bounding box aritmético sobre latitud y longitud. Aproximadamente 0,00068° equivalen a 75 metros. Instalar y aprender la extensión no se amortiza en cinco horas.

---

## 6. Modelo de datos

### 6.1 Tabla `denuncias`

| Campo             | Tipo      | Observaciones                                                  |
| ----------------- | --------- | -------------------------------------------------------------- |
| `id`              | UUID      | Clave primaria                                                 |
| `categoria`       | enum      | bache, arbol_caido, auto_abandonado, alumbrado, residuos, otro |
| `descripcion_ia`  | text      | Generada por el modelo                                         |
| `imagen_url`      | text      | URL pública en Storage                                         |
| `lat`             | float     |                                                                |
| `lng`             | float     |                                                                |
| `direccion`       | text      | Obtenida por geocodificación inversa                           |
| `estado`          | enum      | nueva, derivada, en_curso, resuelta                            |
| `severidad`       | enum      | baja, media, alta                                              |
| `confirmaciones`  | int       | Contador denormalizado para ordenar el feed                    |
| `duplicado_de_id` | UUID nulo | Trazabilidad de duplicados detectados                          |
| `creado_en`       | timestamp |                                                                |

### 6.2 Tabla `votos`

| Campo         | Tipo      | Observaciones                |
| ------------- | --------- | ---------------------------- |
| `id`          | UUID      | Clave primaria               |
| `denuncia_id` | UUID      | Clave foránea                |
| `voter_hash`  | text      | Identificador de dispositivo |
| `creado_en`   | timestamp |                              |

Índice único sobre (`denuncia_id`, `voter_hash`).

### 6.3 Tabla `moderacion_log`

| Campo         | Tipo      | Observaciones                     |
| ------------- | --------- | --------------------------------- |
| `id`          | UUID      | Clave primaria                    |
| `denuncia_id` | UUID nulo | Nulo si la denuncia fue rechazada |
| `payload_ia`  | JSON      | Respuesta completa del modelo     |
| `resultado`   | enum      | aprobada, rechazada, duplicada    |

Esta tabla no es imprescindible para el funcionamiento, pero permite mostrar al jurado el razonamiento de la IA, lo que refuerza mucho la presentación.

---

## 7. Pipeline de carga de una denuncia

1. El cliente comprime la fotografía y la envía junto con las coordenadas.
2. El backend valida tipo MIME y tamaño, y elimina los metadatos EXIF.
3. La imagen se sube al bucket de almacenamiento.
4. **Llamada IA #1 — moderación y clasificación.** Si la imagen no es apta, se responde `422` con el motivo y no se persiste nada.
5. **Búsqueda de candidatos.** Consulta SQL por misma categoría, radio de 75 metros y ventana de 30 días, excluyendo denuncias resueltas.
6. **Llamada IA #2 — comparación.** Solo si hubo candidatos. Si el modelo determina que es el mismo hecho, se responde `409` con el identificador de la denuncia existente y se registra automáticamente una confirmación.
7. Si supera ambas etapas, se persiste la denuncia con estado `nueva`.

### 7.1 Contrato de la llamada IA #1

El prompt debe exigir JSON estricto, sin bloques de código ni texto adicional:

```json
{
  "apta": true,
  "motivo_rechazo": null,
  "categoria": "bache",
  "descripcion": "Bache de aproximadamente 1 m sobre calzada asfáltica",
  "severidad": "media",
  "contiene_personas": false,
  "contiene_patente": true
}
```

Criterios de rechazo a instruir en el prompt: contenido sexual o violento, captura de pantalla o imagen manifiestamente extraída de internet, selfie o fotografía sin relación con el espacio público, imagen ilegible o sin objeto identificable.

### 7.2 Contrato de la llamada IA #2

Se envían ambas imágenes junto con la distancia entre puntos y se solicita:

```json
{
  "mismo_hecho": true,
  "confianza": 0.87,
  "justificacion": "Mismo bache visto desde otro ángulo, coincide el cordón y la señalización"
}
```

Se considera duplicado a partir de una confianza de 0,75.

### 7.3 Nota sobre protección de datos

Los campos `contiene_personas` y `contiene_patente` tienen un costo marginal nulo y un alto retorno: permiten advertir al usuario que su fotografía expone datos de terceros. Una plataforma de denuncias anónimas que publica rostros o patentes de dominio enfrenta un problema real bajo la Ley 25.326 de Protección de Datos Personales. Incorporar la advertencia demuestra madurez del diseño ante el jurado.

---

## 8. API

| Método  | Ruta                        | Función                                                | Respuestas                                       |
| ------- | --------------------------- | ------------------------------------------------------ | ------------------------------------------------ |
| `POST`  | `/api/denuncias`            | Alta de denuncia (multipart: imagen, lat, lng)         | `201` creada / `422` rechazada / `409` duplicada |
| `GET`   | `/api/denuncias`            | Listado con filtros de bbox, categoría, estado y orden | `200`                                            |
| `GET`   | `/api/denuncias/{id}`       | Detalle                                                | `200` / `404`                                    |
| `POST`  | `/api/denuncias/{id}/voto`  | Confirmación                                           | `201` / `409` ya votada                          |
| `GET`   | `/api/admin/denuncias`      | Cola de gestión (header `X-Admin-Token`)               | `200` / `401`                                    |
| `PATCH` | `/api/admin/denuncias/{id}` | Cambio de estado (header `X-Admin-Token`)              | `200` / `401`                                    |

### 8.1 Control de votos sin registro

El `voter_hash` se compone de un UUID generado en el navegador y guardado en `localStorage`, combinado con un hash de la dirección IP. No es infalible: quien borre el almacenamiento local o cambie de red puede votar nuevamente. Conviene declararlo abiertamente en la presentación, porque sin identidad fuerte no hay unicidad garantizada y el diseño lo asume de manera consciente.

### 8.2 Panel de gestión

Para el MVP no se implementa autenticación. La ruta `/admin?token=xxx` compara el token contra una variable de entorno. Es suficiente para demostrar el circuito completo sin consumir una hora en un sistema de login que nadie va a evaluar.

---

## 9. Cronograma de las 5 horas

| Tramo       | Dev 1: DB & API Backend                                                                   | Dev 2: Frontend (Feed y Mapa)                                              | Dev 3: Frontend (Carga y Panel)                                               |
| ----------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 0:00 – 0:30 | Setup de Prisma en `packages/db`, creación de tablas y **despliegue vacío a AWS Amplify** | Scaffolding de componentes UI en `packages/ui` e integración del mapa base | Creación de componentes compartidos (`packages/ui`) y estructura del layout   |
| 0:30 – 1:30 | APIs de lectura/escritura en `apps/web/src/app/api`, carga de imágenes a S3, IA simulada  | Consumo de marcadores de mapa e interacción de MapLibre en `apps/web`      | Formulario de carga de denuncia: cámara, geolocalización nativa, preview      |
| 1:30 – 2:45 | Integración de SDK de Gemini (Llamadas #1 y #2) y lógica de duplicados en la API          | Feed en modo lista, filtrados de denuncias por estado y página de detalle  | Diseño de flujos y pantallas para imágenes rechazadas o duplicados detectados |
| 2:45 – 3:45 | Lógica de votos con control de unicidad de dispositivo y endpoint PATCH para estado       | Botón de confirmación y recuento en tiempo real en la vista de detalle     | Panel de administración `/admin` con cambio de estado de denuncias            |
| 3:45 – 4:15 | Pruebas de integración monorepo y corrección de bugs                                      | Integración de API final                                                   | Integración de API final                                                      |
| 4:15 – 5:00 | Carga de datos reales de prueba, ensayo de la demo y guion de presentación                |                                                                            |                                                                               |

**Regla innegociable:** desplegar desde el minuto 20 aunque no haya funcionalidad. La API de geolocalización no opera sin HTTPS, y descubrirlo a las cuatro horas resulta fatal.

---

## 10. Riesgos y mitigaciones

| Riesgo                                       | Impacto | Mitigación                                                                                         |
| -------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------- |
| La red del evento degrada la geolocalización | Alto    | Parámetro `?demo=1` que fuerza coordenadas fijas de Corrientes                                     |
| Latencia del modelo de IA                    | Medio   | Indicador de progreso con los pasos visibles: "Analizando imagen…", "Buscando reportes similares…" |
| Mapa vacío en la demostración                | Alto    | Precargar entre 8 y 10 denuncias reales de la ciudad antes de presentar                            |
| Falla del proveedor de IA                    | Alto    | Variable de entorno que activa respuestas simuladas y permite continuar la demo                    |
| Cuota de Nominatim agotada                   | Bajo    | La dirección es opcional; mostrar coordenadas si falla                                             |
| Integración tardía entre capas               | Alto    | Contratos de API acordados y simulados en la primera media hora                                    |

---

## 11. Guion de la demostración

1. Abrir el mapa con las denuncias precargadas y filtrar por categoría.
2. Cargar una denuncia nueva desde el teléfono y mostrar el análisis de la IA en tiempo real.
3. Intentar subir una imagen inadecuada y mostrar el rechazo con su motivo.
4. **Momento clave:** subir una fotografía del mismo bache ya reportado, tomada desde otro ángulo, y mostrar cómo el sistema responde "alguien ya reportó esto", redirige a la publicación existente y suma una confirmación.
5. Confirmar la denuncia y ver cómo asciende en el orden del feed.
6. Entrar al panel de gestión y marcar la denuncia como derivada, luego como resuelta.
7. Cerrar mostrando el mapa con los estados diferenciados por color.

El paso 4 es el que distingue el proyecto de un formulario de contacto. Debe ensayarse específicamente.

---

## 12. Extensiones posteriores al MVP

Verificación de proximidad temporal mediante metadatos EXIF, difuminado automático de rostros y patentes, integración con sistemas municipales de expedientes, panel de indicadores de tiempo de resolución por categoría y zona, notificación al denunciante mediante código de seguimiento anónimo, y ponderación de confirmaciones por proximidad geográfica del votante.
