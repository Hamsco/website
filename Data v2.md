# Estructura de Datos v2 — Hamsco Store México (`hamsco.mx`)

Esquema simplificado para **PayloadCMS v3** siguiendo convenciones nativas (`/payload`), con colecciones, campos, opciones y etiquetas en **español** (sin acentos en claves técnicas).

> **Nota técnica:** PayloadCMS y sus plugins inyectan algunos campos de sistema en inglés (`id`, `createdAt`, `updatedAt`, `_status`, `email`, `password`, `slug`, `meta`, `parent`, `breadcrumbs`). Todos los datos propios de negocio van en español.

---

## 1. Principios de Diseño (v1 → v2)

| Cambio | Antes (v1) | Ahora (v2) | Beneficio |
| :--- | :--- | :--- | :--- |
| **Catálogos** | Meta-tabla `catalog-options` (9 grupos, `key` compuesto, 9 relaciones) | Colección simple **`origenes`** editable en Admin + **`select` nativo** para listas fijas | Elimina joins innecesarios y simplifica gestión en `/admin` |
| **Slugs** | Hooks manuales `slugify` + `beforeValidate` | Helper nativo `slugField({ useAsSlug: 'titulo' \| 'nombre' })` | Autogenerado, único, indexado y botón regenerar en sidebar |
| **Borradores** | Sin flujo borrador/publicado | `versions: { drafts: true }` en contenido publicable (`lotes`, `paginas`, `testimonios`) | Inyecta `_status` (`draft \| published \| changed`) nativamente |
| **Portada y páginas** | Global `home-page` + colección `legal-pages` separados | Portada (`slug: 'inicio'`), páginas internas y legales (`tipo: 'legal'`) unificadas en **`paginas`**; solo **1 global** (`configuracion-sitio`) | Un solo modelo editable con bloques para todo el contenido web |
| **Precios en `lotes`** | Solo `priceMin` + `priceMax` | `modoPrecio` (`unico \| rango`) + `admin.condition` para **`precio`** único o **`precioMin`/`precioMax`** | Soporta precio fijo o rango sin ambigüedad para editores |
| **Galería en `lotes`** | `array` con subcampo `image` + `caption` | `upload` con `hasMany: true` | Carga directa múltiple sin wrapper `array` |
| **Layout Admin** | Campos mezclados en área principal | `admin.position: 'sidebar'` solo para campos cortos (`slug`, relaciones, `select`, `checkbox`, orden) | Formulario más limpio y legible |
| **Auth / Roles** | `rol` sin caché en token | `saveToJWT: true` en `usuarios.rol` | Control de acceso sin consultas extra a BD |

---

## 2. Colecciones Propias (9)

> Todas las colecciones incluyen automáticamente `id`, `createdAt` y `updatedAt`.

### 1. `lotes` — Lotes y Pallets
- **Descripción:** Catálogo comercial principal de Hamsco. Almacena cada pallet, lote o liquidación disponible para venta (mayoreo, menudeo o institucional), con su origen, categoría, modalidad de precio (fijo o rango), inventario visual real y mensaje directo a WhatsApp. Alimenta `/catalogo`, `/catalogo/[slug]` y los destacados en inicio.
- **Grupo Admin:** `Catálogo` · **Título:** `titulo` · **Borradores:** `versions: { drafts: true }`
- **Columnas por defecto:** `['titulo', 'origen', 'categoria', 'disponibilidad', 'destacado', '_status']`
- **Acceso:** Lectura pública solo `_status = 'published'`; usuarios autenticados ven y editan todo.
- **Plugins:** SEO (`meta`), Search (prioridad `20`), Import/Export (CSV/JSON), Redirects (destino), MCP (CRUD).

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `titulo` | `text` | Sí | Main | Nombre comercial del lote o pallet |
| `sku` | `text` | No | Main | `unique: true` (ej. `HAM-PAL-001`) |
| `modoPrecio` | `radio` | Sí | Main | Default `'unico'`, `layout: 'horizontal'`. Opciones: `unico` (Precio único), `rango` (Rango mín/máx) |
| `precio` | `number` | Condicional | Main | `min: 0`. Visible y requerido si `modoPrecio === 'unico'` (MXN) |
| `precioMin` | `number` | Condicional | Main | `min: 0`. Visible y requerido si `modoPrecio === 'rango'` (MXN) |
| `precioMax` | `number` | Condicional | Main | `min: 0`, validación `>= precioMin`. Visible y requerido si `modoPrecio === 'rango'` (MXN) |
| `valorRetail` | `number` | No | Main | `min: 0`. Valor comercial (retail) estimado en MXN |
| `piezasEstimadas` | `text` | No | Main | Cantidad aproximada en texto breve (ej. `"80–120 piezas"`) |
| `resumen` | `textarea` | Sí | Main | Resumen comercial para tarjetas, búsqueda y SEO |
| `descripcion` | `richText` | No | Main | Editor Lexical: detalle del lote, contenido habitual y condiciones de compra |
| `imagenPortada` | `upload` | No | Main | `relationTo: 'multimedia'`, `filterOptions: { mimeType: { contains: 'image' } }` |
| `galeria` | `upload` | No | Main | `relationTo: 'multimedia'`, `hasMany: true`, `filterOptions: { mimeType: { contains: 'image' } }` |
| `mensajeWhatsapp` | `text` | No | Main | Mensaje prellenado de WhatsApp (si queda vacío, se genera automático con título, origen y SKU) |
| `meta` *(SEO)* | `group` | No | Tab SEO | `{ title?: text, description?: textarea, image?: upload(multimedia) }` |
| `slug` | `slugField({ useAsSlug: 'titulo' })` | Sí | Sidebar | Autogenerado desde `titulo`, único e indexado |
| `categoria` | `relationship` | Sí | Sidebar | `relationTo: 'categorias'`, `maxDepth: 1`, `index: true` |
| `origen` | `relationship` | Sí | Sidebar | `relationTo: 'origenes'`, `maxDepth: 1`, `index: true`, `filterOptions: { activo: { equals: true } }` |
| `modalidad` | `select` | Sí | Sidebar | `index: true`. Opciones: `mayoreo`, `menudeo`, `institucional` |
| `condicion` | `select` | Sí | Sidebar | Opciones: `nuevo-saldo`, `devolucion-revisada`, `empaque-danado`, `mixto-ab` |
| `disponibilidad` | `select` | Sí | Sidebar | Default `'disponible'`, `index: true`. Opciones: `disponible`, `ultimas-unidades`, `bajo-pedido`, `agotado` |
| `destacado` | `checkbox` | No | Sidebar | Default `false`, `index: true`. Destacar en inicio |

---

### 2. `origenes` — Orígenes / Tiendas Proveedoras
- **Descripción:** Catálogo administrable de cadenas o procedencias de la mercancía (Costco, Amazon, Walmart, Target, Mixto, etc.). Permite agregar nuevos proveedores desde `/admin` o desactivar antiguos sin romper lotes históricos. Se usa en filtros del catálogo y fichas de lote.
- **Grupo Admin:** `Catálogo` · **Título:** `nombre` · **Borradores:** No
- **Columnas por defecto:** `['nombre', 'slug', 'activo', 'orden']`
- **Acceso:** Lectura pública; escritura solo usuarios autenticados.
- **Plugins:** Import/Export (CSV/JSON), MCP (CRUD).

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `nombre` | `text` | Sí | Main | Nombre del origen (ej. `Costco`, `Amazon`, `Walmart`, `Mixto`) |
| `descripcion` | `textarea` | No | Main | Texto breve opcional para tarjetas o filtros |
| `slug` | `slugField({ useAsSlug: 'nombre' })` | Sí | Sidebar | Autogenerado desde `nombre`, único e indexado |
| `activo` | `checkbox` | No | Sidebar | Default `true`. Oculta en nuevos lotes sin romper históricos |
| `orden` | `number` | No | Sidebar | Default `0`. Orden de despliegue |

---

### 3. `categorias` — Categorías
- **Descripción:** Clasificación de líneas de producto para organizar el catálogo (Hogar y Cocina, Electrónica, Herramientas, Temporada, etc.). Soporta subcategorías mediante Nested Docs (`parent` y `breadcrumbs`) y alimenta filtros, navegación y SEO de `/catalogo`.
- **Grupo Admin:** `Catálogo` · **Título:** `nombre` · **Borradores:** No
- **Columnas por defecto:** `['nombre', 'slug', 'parent', 'orden']`
- **Acceso:** Lectura pública; escritura solo usuarios autenticados.
- **Plugins:** Nested Docs (`parent`, `breadcrumbs`), Search (prioridad `15`), Import/Export (CSV/JSON), Redirects (destino), MCP (CRUD).

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `nombre` | `text` | Sí | Main | Nombre de la categoría |
| `descripcion` | `textarea` | No | Main | Descripción breve de la categoría |
| `breadcrumbs` *(Nested Docs)* | `array` | Auto | Main | `{ doc: relationship(categorias), url: text, label: text }` |
| `slug` | `slugField({ useAsSlug: 'nombre' })` | Sí | Sidebar | Autogenerado desde `nombre`, único e indexado |
| `parent` *(Nested Docs)* | `relationship` | No | Sidebar | `relationTo: 'categorias'` (jerarquía padre/hijo) |
| `orden` | `number` | No | Sidebar | Default `0` |

---

### 4. `multimedia` — Multimedia
- **Descripción:** Biblioteca central de imágenes reales del negocio: tarimas emplayadas, almacén, unboxings, logotipos e imágenes de portada/SEO. Genera automáticamente recortes optimizados con `sharp` y exige texto alternativo (`textoAlt`) para accesibilidad y posicionamiento orgánico.
- **Grupo Admin:** `Contenido` · **Borradores:** No
- **Configuración `upload`:** `staticDir: 'media'`, `mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']`, `adminThumbnail: 'thumbnail'`, `focalPoint: true`, `crop: true`.
- **Tamaños (`sharp`):** `thumbnail` (`480×360`), `card` (`800×600`), `hero` (`1600×auto`).
- **Acceso:** Lectura pública; escritura solo usuarios autenticados.

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `textoAlt` | `text` | Sí | Main | Texto alternativo SEO obligatorio |
| `pieDeFoto` | `text` | No | Main | Pie de foto opcional |
| *(Metadatos `upload`)* | Auto | Auto | — | `url`, `thumbnailURL`, `filename`, `mimeType`, `filesize`, `width`, `height`, `focalX`, `focalY`, `sizes` |

---

### 5. `cotizaciones` — Solicitudes de Cotización
- **Descripción:** Registro comercial de leads y solicitudes enviadas desde el formulario de `/cotizar` o desde la ficha de un lote específico. Permite al equipo de ventas dar seguimiento por estado (`nueva` → `cerrada`), consultar código postal, presupuesto estimado y exportar leads a CSV.
- **Grupo Admin:** `Ventas` · **Título:** `nombre` · **Borradores:** No
- **Columnas por defecto:** `['nombre', 'telefono', 'codigoPostal', 'modalidad', 'estado', 'createdAt']`
- **Acceso:** Solo usuarios autenticados en Admin (alta pública validada vía `POST /api/quotes`).
- **Plugins:** Import/Export (solo export CSV/JSON), MCP (`find`, `update`).

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `nombre` | `text` | Sí | Main | Nombre completo del cliente |
| `telefono` | `text` | Sí | Main | WhatsApp o teléfono de contacto |
| `correo` | `email` | No | Main | Correo electrónico |
| `codigoPostal` | `text` | Sí | Main | Código postal de destino (5 dígitos) |
| `lote` | `relationship` | No | Main | `relationTo: 'lotes'`, `maxDepth: 1` (lote desde el que cotizó) |
| `categoria` | `relationship` | No | Main | `relationTo: 'categorias'`, `maxDepth: 1` (categoría de interés) |
| `notas` | `textarea` | No | Main | Comentarios adicionales del cliente |
| `aceptoPrivacidad` | `checkbox` | Sí | Main | Aceptación explícita de Política de Privacidad |
| `estado` | `select` | Sí | Sidebar | Default `'nueva'`, `index: true`. Opciones: `nueva`, `contactada`, `cotizada`, `cerrada` |
| `modalidad` | `select` | No | Sidebar | Opciones: `mayoreo`, `menudeo`, `institucional` |
| `rangoPresupuesto` | `select` | No | Sidebar | Opciones: `menos-10k`, `10k-25k`, `25k-60k`, `mas-60k` |

---

### 6. `testimonios` — Testimonios
- **Descripción:** Reseñas y prueba social de compradores reales (revendedores, tiendas, menudeo o compras institucionales) con calificación, ciudad y foto opcional de entrega/unboxing. Soporta borradores para revisar antes de publicar.
- **Grupo Admin:** `Contenido` · **Título:** `nombreCliente` · **Borradores:** `versions: { drafts: true }`
- **Columnas por defecto:** `['nombreCliente', 'ciudad', 'tipoComprador', 'calificacion', '_status']`
- **Acceso:** Lectura pública solo `_status = 'published'`; usuarios autenticados todo.
- **Plugins:** Import/Export (CSV/JSON), MCP (CRUD).

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `nombreCliente` | `text` | Sí | Main | Nombre del cliente |
| `ciudad` | `text` | Sí | Main | Ciudad y estado (ej. `Monterrey, N.L.`) |
| `comentario` | `textarea` | Sí | Main | Reseña o comentario del comprador |
| `loteAdquirido` | `text` | No | Main | Referencia breve del lote adquirido |
| `foto` | `upload` | No | Main | `relationTo: 'multimedia'`, filtro `image/*` |
| `tipoComprador` | `select` | No | Sidebar | Opciones: `revendedor`, `tienda`, `menudeo`, `institucional` |
| `calificacion` | `number` | Sí | Sidebar | `min: 1`, `max: 5`, default `5` |

---

### 7. `preguntas-frecuentes` — Preguntas Frecuentes (FAQ)
- **Descripción:** Base de respuestas claras sobre compras, envíos, formas de pago y garantías. Alimenta la sección `/preguntas-frecuentes`, el buscador interno y el marcado estructurado JSON-LD `FAQPage`.
- **Grupo Admin:** `Contenido` · **Título:** `pregunta` · **Borradores:** No
- **Columnas por defecto:** `['pregunta', 'tema', 'orden']`
- **Acceso:** Lectura pública; escritura solo usuarios autenticados.
- **Plugins:** Search (prioridad `10`), Import/Export (CSV/JSON), MCP (CRUD).

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `pregunta` | `text` | Sí | Main | Pregunta frecuente |
| `respuesta` | `textarea` | Sí | Main | Respuesta detallada |
| `tema` | `select` | No | Sidebar | Opciones: `compras`, `envios`, `pagos`, `garantia` |
| `orden` | `number` | No | Sidebar | Default `0` |

---

### 8. `paginas` — Páginas (Inicio, Internas y Legales)
- **Descripción:** Gestor modular pensado para editores: todo el contenido visual de portada (`slug: 'inicio'`), páginas informativas/landings y documentos legales (`tipo: 'legal'`) se construye arrastrando y ordenando bloques en **`secciones`** (`type: 'blocks'`, `initCollapsed: true`).
- **Grupo Admin:** `Contenido` · **Título:** `titulo` · **Borradores:** `versions: { drafts: true }`
- **Convención de rutas:** `slug: 'inicio'` → `/` · `tipo: 'legal'` → `/legal/[slug]` · `inicio | nosotros | servicios | contacto` → `/[slug]`.
- **Columnas por defecto:** `['titulo', 'slug', 'tipo', 'mostrarEnMenu', 'mostrarEnPie', '_status', 'updatedAt']`
- **Acceso:** Lectura pública solo `_status = 'published'`; usuarios autenticados todo.
- **Plugins:** SEO (`meta`), Search (prioridad `12`), Redirects (destino), Form Builder (destino redirect), Import/Export (CSV/JSON), MCP (CRUD).

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `titulo` | `text` | Sí | Main | Título de la página (ej. *Inicio*, *Cómo comprar*, *Política de Privacidad*) |
| `resumen` | `textarea` | No | Main | Resumen breve para listados, búsqueda y fallback SEO |
| `secciones` | `blocks` | No | Main | `initCollapsed: true`. Constructor modular de secciones ordenables (10 bloques, ver abajo) |
| `meta` *(SEO)* | `group` | No | Tab SEO | `{ title?: text, description?: textarea, image?: upload(multimedia) }` |
| `slug` | `slugField({ useAsSlug: 'titulo' })` | Sí | Sidebar | Autogenerado desde `titulo`, único e indexado (`inicio` para `/`) |
| `tipo` | `select` | Sí | Sidebar | Default `'inicio'`, `index: true`. Opciones: `inicio` (Inicio), `nosotros` (Nosotros), `servicios` (Servicios), `contacto` (Contacto), `legal` (Legal) |
| `mostrarEnMenu` | `checkbox` | No | Sidebar | Default `false`. Mostrar enlace en menú superior |
| `mostrarEnPie` | `checkbox` | No | Sidebar | Default `false`. Mostrar enlace en pie de página |
| `orden` | `number` | No | Sidebar | Default `0`. Orden en navegación |

**Bloques de `paginas.secciones` (10 secciones editoriales):**
1. `portada` — `etiqueta` (`text`), `encabezado` (`text`, req), `subtitulo` (`textarea`), `botonPrimarioTexto`/`Url`, `botonSecundarioTexto`/`Url`, `imagen` (`upload -> multimedia`)
2. `contenido` — `encabezado` (`text`), `cuerpo` (`richText` Lexical, req) *(usado también para texto legal)*
3. `metricas` — `elementos` (`array`, `maxRows: 4`: `{ valor: text (req), etiqueta: text (req) }`)
4. `pilares` — `etiqueta` (`text`), `encabezado` (`text`), `elementos` (`array`, `maxRows: 4`: `{ titulo: text (req), descripcion: textarea (req) }`)
5. `pasos` — `etiqueta` (`text`), `encabezado` (`text`), `elementos` (`array`, `maxRows: 5`: `{ numero: text, titulo: text (req), descripcion: textarea (req) }`)
6. `lotesDestacados` — `etiqueta` (`text`), `encabezado` (`text`, req), `subtitulo` (`textarea`), `soloDestacados` (`checkbox`, default `true`), `limite` (`number`, 1–12, default `6`)
7. `testimonios` — `etiqueta` (`text`), `encabezado` (`text`, req), `limite` (`number`, 1–9, default `3`)
8. `preguntasFrecuentes` — `etiqueta` (`text`), `encabezado` (`text`, req), `tema` (`select`: `todos \| compras \| envios \| pagos \| garantia`), `limite` (`number`, 1–20, default `6`)
9. `llamadoAccion` — `encabezado` (`text`, req), `descripcion` (`textarea`), `botonTexto` (`text`), `botonUrl` (`text`), `tema` (`select`: `claro \| marino`, default `'marino'`)
10. `formulario` — `etiqueta` (`text`), `encabezado` (`text`), `introduccion` (`textarea`), `formulario` (`relationship -> forms`, req)

---

### 9. `usuarios` — Usuarios
- **Descripción:** Cuentas con acceso al panel `/admin` y control de permisos por rol. Los administradores gestionan usuarios y configuración general; los editores administran catálogo, páginas y contenido comercial.
- **Grupo Admin:** `Administración` · **Título:** `email` · **Auth:** `auth: true`
- **Acceso:** Solo `administrador` crea/edita/elimina usuarios; cada usuario lee y actualiza su propio perfil.

| Campo | Tipo Payload | Requerido | Posición | Configuración / Opciones |
| :--- | :--- | :---: | :--- | :--- |
| `email` | `email` | Sí | Main | Inyectado por `auth: true` (inicio de sesión) |
| `password` | `text` | Sí | Main | Hasheado, inyectado por `auth: true` |
| `nombre` | `text` | Sí | Main | Nombre completo del usuario |
| `rol` | `select` | Sí | Sidebar | Default `'editor'`, `saveToJWT: true`. Opciones: `administrador`, `editor` |

---

## 3. Global (1)

### 1. `configuracion-sitio` — Configuración del Sitio
- **Descripción:** Documento único con la identidad, canales de contacto y datos operativos compartidos en todo el sitio (header, footer, botón flotante de WhatsApp, barra de avisos y redes sociales).
- **Grupo Admin:** `Configuración` · **Lectura pública:** Sí · **MCP:** `find`, `update`.

| Campo | Tipo Payload | Requerido | Configuración / Opciones |
| :--- | :--- | :---: | :--- |
| `nombreMarca` | `text` | Sí | Nombre comercial (`HAMSCO® — Hamsco Store México`) |
| `eslogan` | `text` | No | Eslogan principal mostrado en footer |
| `barraAviso` | `text` | No | Texto de la barra superior promocional |
| `logoClaro` | `upload` | No | `relationTo: 'multimedia'` (sobre fondos claros) |
| `logoNegativo` | `upload` | No | `relationTo: 'multimedia'` (versión blanca sobre fondos oscuros) |
| `numeroWhatsapp` | `text` | Sí | Número con lada, solo dígitos (ej. `5215500000000`) |
| `mensajeWhatsappDefault` | `text` | No | Mensaje prellenado global para botones de WhatsApp |
| `telefonoVisible` | `text` | No | Teléfono con formato legible |
| `correo` | `email` | No | Correo comercial |
| `direccionAlmacen` | `text` | No | Dirección de almacén / piso de venta |
| `horarioAtencion` | `text` | No | Horarios de atención |
| `redesSociales` | `array` | No | `{ plataforma: select (facebook \| instagram \| tiktok \| youtube, req), url: text (req) }` |

---

## 4. Plugins Activos y Colecciones Generadas (7)

Se conservan los 7 plugins de `src/payload.config.ts`, conectados a los nuevos slugs en español:

| Plugin | Colección(es) generada(s) | Alcance en v2 |
| :--- | :--- | :--- |
| **SEO** (`@payloadcms/plugin-seo`) | *(Inyecta grupo `meta`)* | `lotes`, `paginas` (`tabbedUI: true`) |
| **Search** (`@payloadcms/plugin-search`) | `search` | Indexa `lotes` (20), `categorias` (15), `paginas` (12), `preguntas-frecuentes` (10). Campos extra solo lectura: `slug`, `resumen`, `origen` (leído de `origenes.nombre`) |
| **Import/Export** (`@payloadcms/plugin-import-export`) | `exports`, `imports` | Import/Export CSV/JSON en `lotes`, `origenes`, `categorias`, `paginas`, `preguntas-frecuentes`, `testimonios`; solo Export en `cotizaciones` |
| **Redirects** (`@payloadcms/plugin-redirects`) | `redirects` | Redirecciones `301`/`302` hacia `lotes`, `categorias`, `paginas` o URL personalizada |
| **Form Builder** (`@payloadcms/plugin-form-builder`) | `forms`, `form-submissions` | Bloques: `text`, `textarea`, `select`, `email`, `state`, `country`, `checkbox`, `number`, `message`, `date` (`payment: false`). Redirects hacia `lotes`, `paginas` |
| **Nested Docs** (`@payloadcms/plugin-nested-docs`) | *(Inyecta `parent`, `breadcrumbs`)* | `categorias` (URL base `/catalogo`) |
| **MCP** (`@payloadcms/plugin-mcp`) | `payload-mcp-api-keys` | CRUD: `lotes`, `origenes`, `categorias`, `paginas`, `preguntas-frecuentes`, `testimonios` · `find/update`: `cotizaciones`, `configuracion-sitio` |

> **Colecciones internas de PayloadCMS (5):** `payload-kv`, `payload-jobs`, `payload-locked-documents`, `payload-preferences`, `payload-migrations` (gestionadas automáticamente).

---

## 5. Diagrama de Relaciones (v2)

```mermaid
erDiagram
    ORIGENES ||--o{ LOTES : "origen"
    CATEGORIAS ||--o{ CATEGORIAS : "parent (Nested Docs)"
    CATEGORIAS ||--o{ LOTES : "categoria"
    CATEGORIAS ||--o{ COTIZACIONES : "categoria"
    LOTES ||--o{ COTIZACIONES : "lote"
    MULTIMEDIA ||--o{ LOTES : "imagenPortada / galeria / meta.image"
    MULTIMEDIA ||--o{ PAGINAS : "secciones.portada.imagen / meta.image"
    MULTIMEDIA ||--o{ TESTIMONIOS : "foto"
    MULTIMEDIA ||--o{ CONFIGURACION_SITIO : "logoClaro / logoNegativo"
    FORMS ||--o{ FORM_SUBMISSIONS : "form"
    FORMS ||--o{ PAGINAS : "secciones.formulario"
    USUARIOS ||--o{ PAYLOAD_MCP_API_KEYS : "user"
    LOTES ||--o{ SEARCH : "doc"
    CATEGORIAS ||--o{ SEARCH : "doc"
    PAGINAS ||--o{ SEARCH : "doc"
    PREGUNTAS_FRECUENTES ||--o{ SEARCH : "doc"
    LOTES ||--o{ REDIRECTS : "to.reference"
    CATEGORIAS ||--o{ REDIRECTS : "to.reference"
    PAGINAS ||--o{ REDIRECTS : "to.reference"
```
