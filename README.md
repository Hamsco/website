# Hamsco Store México (`hamsco.mx`)

Sitio web corporativo y catálogo de pallets, saldos y liquidaciones construido con:

- **Next.js 16 (App Router)**
- **PayloadCMS v3.97** (integrado nativamente en `/admin` y `/api`)
- **PostgreSQL** (`@payloadcms/db-postgres`)
- **TypeScript** + **Tailwind CSS v4** (tokens oficiales de `DESIGN.md`)

---

## Inicio rápido

1. **Configurar PostgreSQL en `.env`**
   - Edita `DATABASE_URI` en `.env` con tu conexión de Supabase, Neon o PostgreSQL local.
   - Si prefieres PostgreSQL local con Docker:
     ```bash
     docker compose up -d
     ```

2. **Poblar datos iniciales en PayloadCMS (opcional, recomendado)**
   ```bash
   pnpm seed
   ```

3. **Ejecutar en desarrollo**
   ```bash
   pnpm dev
   ```
   - Sitio web: `http://localhost:3000`
   - Panel administrativo CMS: `http://localhost:3000/admin` (la primera vez te pedirá crear el usuario administrador).

4. **Comandos útiles**
   - `pnpm typecheck` — valida TypeScript (`tsc --noEmit`).
   - `pnpm build` — genera build de producción Next.js + PayloadCMS.
   - `pnpm generate:types` — regenera `src/payload-types.ts`.
   - `pnpm generate:importmap` — regenera `src/app/(payload)/admin/importMap.js`.

---

## Plugins PayloadCMS activos

| Plugin | Paquete | Función en Hamsco |
| :--- | :--- | :--- |
| **Form Builder** | `@payloadcms/plugin-form-builder` | Crea formularios dinámicos (`forms`) y almacena respuestas (`form-submissions`). Componente frontend: `src/components/DynamicCmsForm.tsx`. |
| **Import/Export** | `@payloadcms/plugin-import-export` | Importación/exportación CSV y JSON síncrona en `lots`, `categories`, `faqs`, `testimonials`, y exportación en `quote-requests`. |
| **MCP** | `@payloadcms/plugin-mcp` | Expone servidor MCP en `/api/mcp` con permisos granulares por colección/global mediante `payload-mcp-api-keys`. |
| **Nested Docs** | `@payloadcms/plugin-nested-docs` | Agrega `parent` y `breadcrumbs` automáticos a `categories`. |
| **Redirects** | `@payloadcms/plugin-redirects` | Administra redirecciones `301`/`302` (`redirects`) resueltas automáticamente por `src/app/(frontend)/[...slug]/page.tsx`. |
| **Search** | `@payloadcms/plugin-search` | Indexa `lots`, `categories`, `faqs` y `legal-pages` en `search` para el buscador `/buscar`. |
| **SEO** | `@payloadcms/plugin-seo` | Añade pestaña SEO (`meta.title`, `meta.description`, `meta.image`) a `lots`, `legal-pages` y global `home-page`, conectada a `generateMetadata`. |

---

## Colecciones principales

Todas las colecciones incluyen automáticamente `id`, `createdAt` y `updatedAt`.

### 1. Catálogos y Opciones Dinámicas (`catalog-options`)
- **Archivo:** `src/collections/CatalogOptions.ts` · **Grupo Admin:** `Catálogos / Opciones` · **Lectura pública:** Sí
- **Plugins activos:** Import/Export (CSV/JSON), MCP (CRUD).
- **Función:** Permite agregar, editar, reordenar o desactivar opciones de los 9 catálogos de negocio (`origin`, `modality`, `condition`, `availability`, `buyer-type`, `faq-topic`, `budget-range`, `quote-status`, `social-platform`) sin modificar código ni migraciones.

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `group` | `select` | Sí | Grupo al que pertenece la opción (`origin`, `modality`, `condition`, `availability`, `buyer-type`, `faq-topic`, `budget-range`, `quote-status`, `social-platform`). |
| `label` | `text` | Sí | Etiqueta visible en `/admin` y frontend. |
| `slug` | `text` | Sí | Identificador URL/filtro autogenerado desde `label`. |
| `key` | `text` | Sí | Clave única automática `${group}:${slug}` (solo lectura). |
| `badgeTone` | `select` | No | Tono visual `DESIGN.md` (`neutral`, `amber`, `amber-deep`, `slate`, `muted`). |
| `sortOrder` | `number` | No | Orden de despliegue. Default: `0`. |
| `active` | `checkbox` | No | Activa/desactiva la opción sin romper registros históricos. Default: `true`. |
| `description` | `textarea` | No | Descripción opcional (usada en tarjetas de origen/modalidad). |

---

### 2. Lotes y Pallets (`lots`)
- **Archivo:** `src/collections/Lots.ts` · **Grupo Admin:** `Catálogo` · **Lectura pública:** Sí
- **Plugins activos:** SEO (`meta`), Search (prioridad `20`), Import/Export (CSV/JSON), MCP (CRUD), Redirects (destino).

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `title` | `text` | Sí | Nombre comercial del lote o pallet (usado como título en Admin). |
| `sku` | `text` | No | Código único (ej. `HAM-PAL-001`). |
| `slug` | `text` | Sí | Slug URL único; se autogenera desde `title` si se deja vacío. |
| `category` | `relationship` | Sí | Relación hacia `categories`. |
| `origin` | `relationship` | Sí | Relación dinámica a `catalog-options` (`group = 'origin'`, `active = true`). |
| `modality` | `relationship` | Sí | Relación dinámica a `catalog-options` (`group = 'modality'`, `active = true`). |
| `condition` | `relationship` | Sí | Relación dinámica a `catalog-options` (`group = 'condition'`, `active = true`). |
| `availability` | `relationship` | Sí | Relación dinámica a `catalog-options` (`group = 'availability'`, `active = true`). |
| `featured` | `checkbox` | No | Destacar lote en la página de inicio. Default: `false`. |
| `priceMin` | `number` | Sí | Precio desde en MXN (`min: 0`). |
| `priceMax` | `number` | No | Precio hasta en MXN para mostrar rango (`min: 0`). |
| `retailValueEstimate` | `number` | No | Valor comercial (retail) estimado en MXN (`min: 0`). |
| `estimatedPiecesMin` | `number` | No | Cantidad mínima aproximada de piezas (`min: 1`). |
| `estimatedPiecesMax` | `number` | No | Cantidad máxima aproximada de piezas (`min: 1`). |
| `shortDescription` | `textarea` | Sí | Resumen comercial mostrado en tarjetas y ficha. |
| `description` | `richText` | No | Descripción detallada (editor Lexical). |
| `highlights` | `array` | No | Lista de puntos clave: `{ text: text (requerido) }`. |
| `purchaseConditions` | `textarea` | No | Condiciones transparentes de liquidación y entrega. |
| `coverImage` | `upload` | No | Foto principal real de la tarima/lote (`media`). |
| `gallery` | `array` | No | Galería de fotos reales: `{ image: upload(media, requerido), caption?: text }`. |
| `whatsappCustomMessage` | `text` | No | Mensaje prellenado personalizado de WhatsApp (si está vacío, se genera automático). |
| `meta` *(SEO)* | `group` | No | `{ title?: text, description?: textarea, image?: upload(media) }`. |

---

### 2. Categorías (`categories`)
- **Archivo:** `src/collections/Categories.ts` · **Grupo Admin:** `Catálogo` · **Lectura pública:** Sí
- **Plugins activos:** Nested Docs (`parent`, `breadcrumbs`), Search (prioridad `15`), Import/Export (CSV/JSON), MCP (CRUD), Redirects (destino).

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `name` | `text` | Sí | Nombre de la categoría (título en Admin). |
| `slug` | `text` | Sí | Slug URL único; se autogenera desde `name`. |
| `description` | `textarea` | No | Descripción breve de la categoría. |
| `sortOrder` | `number` | No | Orden de visualización. Default: `0`. |
| `parent` *(Nested Docs)* | `relationship` | No | Categoría padre dentro de `categories` para crear subcategorías. |
| `breadcrumbs` *(Nested Docs)* | `array` | No | Generado automáticamente: `{ doc: relationship(categories), url: text, label: text }`. |

---

### 3. Multimedia (`media`)
- **Archivo:** `src/collections/Media.ts` · **Grupo Admin:** `Contenido` · **Lectura pública:** Sí
- **Almacenamiento local:** `media/` · **MIME permitidos:** `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`.
- **Tamaños generados (`sharp`):** `thumbnail` (`480×360`), `card` (`800×600`), `hero` (`1600×auto`).

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `alt` | `text` | Sí | Texto alternativo SEO obligatorio. |
| `caption` | `text` | No | Pie de foto opcional. |
| *(Campos de upload)* | `upload` | Auto | `url`, `thumbnailURL`, `filename`, `mimeType`, `filesize`, `width`, `height`, `focalX`, `focalY`, `sizes`. |

---

### 4. Testimonios y Prueba Social (`testimonials`)
- **Archivo:** `src/collections/Testimonials.ts` · **Grupo Admin:** `Contenido` · **Lectura pública:** Sí
- **Plugins activos:** Import/Export (CSV/JSON), MCP (CRUD).

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `authorName` | `text` | Sí | Nombre del cliente (título en Admin). |
| `city` | `text` | Sí | Ciudad y estado (ej. `Monterrey, N.L.`). |
| `buyerType` | `relationship` | No | Relación dinámica a `catalog-options` (`group = 'buyer-type'`, `active = true`). |
| `rating` | `number` | Sí | Calificación de `1` a `5`. Default: `5`. |
| `quote` | `textarea` | Sí | Reseña o comentario del comprador. |
| `purchasedLotSummary` | `text` | No | Referencia del lote adquirido. |
| `photo` | `upload` | No | Foto real de entrega o unboxing (`media`). |

---

### 5. Preguntas Frecuentes (`faqs`)
- **Archivo:** `src/collections/Faqs.ts` · **Grupo Admin:** `Contenido` · **Lectura pública:** Sí
- **Plugins activos:** Search (prioridad `10`), Import/Export (CSV/JSON), MCP (CRUD). Compatible con JSON-LD `FAQPage`.

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `question` | `text` | Sí | Pregunta frecuente (título en Admin). |
| `answer` | `textarea` | Sí | Respuesta detallada. |
| `topic` | `relationship` | No | Relación dinámica a `catalog-options` (`group = 'faq-topic'`, `active = true`). |
| `sortOrder` | `number` | No | Orden de visualización. Default: `0`. |

---

### 6. Páginas Legales (`legal-pages`)
- **Archivo:** `src/collections/LegalPages.ts` · **Grupo Admin:** `Contenido` · **Lectura pública:** Sí
- **Plugins activos:** SEO (`meta`), Search (prioridad `5`), MCP (`find`, `update`), Redirects (destino).

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `title` | `text` | Sí | Título del documento legal (ej. *Política de Privacidad*). |
| `slug` | `text` | Sí | Slug URL único (ej. `privacidad`, `terminos-y-condiciones`). |
| `summary` | `textarea` | No | Resumen introductorio. |
| `content` | `richText` | Sí | Contenido completo en editor Lexical. |
| `meta` *(SEO)* | `group` | No | `{ title?: text, description?: textarea, image?: upload(media) }`. |

---

### 7. Solicitudes de Cotización (`quote-requests`)
- **Archivo:** `src/collections/QuoteRequests.ts` · **Grupo Admin:** `Ventas` · **Acceso:** Solo usuarios autenticados en Admin (el sitio crea registros vía `POST /api/quotes` con validación servidor).
- **Plugins activos:** Import/Export (solo exportación CSV/JSON), MCP (`find`, `update`).

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `name` | `text` | Sí | Nombre completo del prospecto. |
| `phone` | `text` | Sí | Número de WhatsApp o teléfono. |
| `email` | `email` | No | Correo electrónico. |
| `postalCode` | `text` | Sí | Código postal de destino (5 dígitos validados en API). |
| `modality` | `relationship` | No | Relación dinámica a `catalog-options` (`group = 'modality'`, `active = true`). |
| `budgetRange` | `relationship` | No | Relación dinámica a `catalog-options` (`group = 'budget-range'`, `active = true`). |
| `categoryInterest` | `text` | No | Categoría de interés seleccionada. |
| `lotReference` | `text` | No | Nombre/SKU del lote desde el que cotizó. |
| `notes` | `textarea` | No | Comentarios adicionales del cliente. |
| `privacyAccepted` | `checkbox` | Sí | Aceptación explícita de Política de Privacidad (desmarcada por defecto en frontend). |
| `status` | `relationship` | No | Relación dinámica a `catalog-options` (`group = 'quote-status'`, `active = true`). |

---

### 8. Usuarios (`users`)
- **Archivo:** `src/collections/Users.ts` · **Grupo Admin:** `Administración` · **Autenticación:** Activa (`auth: true`).

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `email` | `email` | Sí | Correo de inicio de sesión (inyectado por `auth: true`, título en Admin). |
| `password` | `text` | Sí | Contraseña hasheada (inyectada por `auth: true`). |
| `name` | `text` | Sí | Nombre completo del usuario. |
| `role` | `select` | Sí | Rol operativo (`admin`, `editor`). Default: `editor`. |

---

## Colecciones generadas por plugins

### 9. Formularios (`forms`) — *Form Builder*
- **Grupo Admin:** `Formularios`

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `title` | `text` | Sí | Nombre del formulario. |
| `fields` | `blocks` | No | Bloques habilitados: `text`, `textarea`, `select`, `email`, `state`, `country`, `checkbox`, `number`, `message`, `date` (`payment` deshabilitado). |
| `submitButtonLabel` | `text` | No | Etiqueta del botón de envío. |
| `confirmationType` | `radio` | No | Acción tras envío (`message` o `redirect`). |
| `confirmationMessage` | `richText` | No | Mensaje de confirmación (Lexical). |
| `redirect` | `group` | No | `{ type: 'reference' \| 'custom', reference?: lots \| legal-pages, url?: text }`. |
| `emails` | `array` | No | Notificaciones por correo (`emailTo`, `cc`, `bcc`, `replyTo`, `emailFrom`, `subject`, `message`). Default destinatario: `ventas@hamsco.mx`. |

### 10. Envíos de Formularios (`form-submissions`) — *Form Builder*
- **Grupo Admin:** `Formularios`

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `form` | `relationship` | Sí | Referencia al formulario (`forms`). |
| `submissionData` | `array` | No | Pares clave-valor enviados: `{ field: text, value: text }`. |

### 11. Exportaciones (`exports`) — *Import/Export*
- Registra y almacena los archivos CSV/JSON generados al exportar colecciones habilitadas (`lots`, `categories`, `faqs`, `testimonials`, `quote-requests`).

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `name` | `text` | No | Nombre del archivo exportado. |
| `format` | `select` | Sí | Formato (`csv`, `json`). |
| `collectionSlug` | `text` | Sí | Slug de la colección exportada. |
| `selectionToUse` | `select` | No | Alcance (`currentSelection`, `currentFilters`, `all`). |
| `fields` | `select[]` | No | Columnas/campos incluidos. |
| `limit`, `page`, `sort`, `sortOrder`, `drafts`, `where` | varios | No | Parámetros de consulta aplicados a la exportación + metadatos de archivo descargable. |

### 12. Importaciones (`imports`) — *Import/Export*
- Registra y ejecuta importaciones masivas CSV/JSON hacia `lots`, `categories`, `faqs` y `testimonials`.

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `collectionSlug` | `text` | Sí | Colección destino de la carga. |
| `importMode` | `select` | No | Modo (`create`, `update`, `upsert`). |
| `matchField` | `text` | No | Campo identificador para emparejar registros en `update`/`upsert`. |
| `status` | `select` | No | Estado (`pending`, `completed`, `partial`, `failed`). |
| `summary` | `group` | No | Resumen del proceso: `{ imported, updated, total, issues, issueDetails }` + archivo fuente subido. |

### 13. Redirecciones (`redirects`) — *Redirects*
- **Grupo Admin:** `SEO y Navegación` · **Lectura pública:** Sí

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `from` | `text` | Sí | Ruta de origen (ej. `/oferta-costco`). |
| `to` | `group` | No | `{ type: 'reference' \| 'custom', reference?: lots \| categories \| legal-pages, url?: text }`. |
| `type` | `select` | Sí | Código HTTP (`301` permanente o `302` temporal). |

### 14. Índice de Búsqueda (`search`) — *Search*
- **Grupo Admin:** `SEO y Navegación` · Se sincroniza automáticamente al crear/editar/eliminar en `lots`, `categories`, `faqs` y `legal-pages`.

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `title` | `text` | No | Título normalizado del documento indexado. |
| `priority` | `number` | No | Prioridad de ordenamiento (`lots: 20`, `categories: 15`, `faqs: 10`, `legal-pages: 5`). |
| `doc` | `relationship` | Sí | Relación polimórfica hacia `lots`, `categories`, `faqs` o `legal-pages`. |
| `slug` | `text` | No | Slug del documento para construir enlace directo (solo lectura). |
| `summary` | `textarea` | No | Extracto textual buscable (solo lectura). |
| `origin` | `text` | No | Origen comercial del lote cuando aplica (solo lectura). |

### 15. API Keys MCP (`payload-mcp-api-keys`) — *MCP*
- Controla qué colecciones y globales puede consultar o modificar cada cliente MCP en `/api/mcp`.

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `user` | `relationship` | Sí | Usuario propietario (`users`). |
| `label` | `text` | No | Etiqueta descriptiva de la llave. |
| `description` | `textarea` | No | Propósito de la integración MCP. |
| `lots`, `categories`, `faqs`, `testimonials` | `group` | No | Permisos booleanos `{ find, create, update, delete }`. |
| `legalPages`, `quoteRequests`, `siteSettings`, `homePage` | `group` | No | Permisos booleanos `{ find, update }`. |
| `enableAPIKey`, `apiKey` | auth | Auto | Generación y rotación de llave API MCP. |

> **Nota:** PayloadCMS también mantiene colecciones internas del sistema (`payload-kv`, `payload-jobs`, `payload-locked-documents`, `payload-preferences`, `payload-migrations`) gestionadas automáticamente.

---

## Globales (Configuración única)

### 1. Configuración del Sitio (`site-settings`)
- **Archivo:** `src/globals/SiteSettings.ts` · **Grupo Admin:** `Configuración` · **Lectura pública:** Sí · **MCP:** `find`, `update`.

| Campo | Tipo | Requerido | Detalle / Opciones |
| :--- | :--- | :--- | :--- |
| `brandName` | `text` | Sí | Nombre comercial (`HAMSCO® — Hamsco Store México`). |
| `tagline` | `text` | No | Eslogan principal mostrado en footer. |
| `announcementBar` | `text` | No | Texto de la barra superior promocional. |
| `logoLight` | `upload` | No | Imagotipo original a color para fondos claros (`media`, proporción `22:6.5`). |
| `logoNegative` | `upload` | No | Imagotipo negativo blanco para degradado azul marino (`media`). |
| `whatsappNumber` | `text` | Sí | Número de WhatsApp con lada, solo dígitos (ej. `5215500000000`). |
| `whatsappDefaultMessage` | `text` | No | Mensaje prellenado global para botones de WhatsApp. |
| `phoneDisplay` | `text` | No | Teléfono con formato legible. |
| `email` | `email` | No | Correo comercial (`ventas@hamsco.mx`). |
| `warehouseAddress` | `text` | No | Dirección de almacén / piso de venta. |
| `businessHours` | `text` | No | Horarios de atención. |
| `socialLinks` | `array` | No | Lista de redes: `{ platform: relationship(catalog-options: social-platform), url: text }`. |

---

### 2. Página de Inicio (`home-page`)
- **Archivo:** `src/globals/HomePage.ts` · **Grupo Admin:** `Configuración` · **Lectura pública:** Sí · **Plugins:** SEO (`meta`), MCP (`find`, `update`).

| Campo / Grupo | Subcampos | Detalle |
| :--- | :--- | :--- |
| `hero` (`group`) | `badge` (`text`), `title` (`text`, req), `subtitle` (`textarea`), `primaryCtaLabel` (`text`), `secondaryCtaLabel` (`text`), `heroImage` (`upload: media`) | Encabezado H1 principal, CTAs e imagen real del almacén. |
| `metrics` (`array`, máx. 4) | `value` (`text`, req), `label` (`text`, req) | Cifras destacadas en formato tabular debajo del hero. |
| `pillars` (`array`, máx. 4) | `title` (`text`, req), `description` (`textarea`, req) | Los 4 pilares comunicacionales de marca. |
| `howToBuySteps` (`array`, máx. 5) | `stepNumber` (`text`, req), `title` (`text`, req), `description` (`textarea`, req) | Pasos numerados de compra y logística (reutilizados en `/` y `/como-comprar`). |
| `closingBanner` (`group`) | `title` (`text`), `description` (`textarea`), `ctaLabel` (`text`) | Banner final en degradado azul marino corporativo con logo negativo. |
| `meta` *(SEO)* | `title` (`text`), `description` (`textarea`), `image` (`upload: media`) | Metadatos SEO y OpenGraph de la página principal (`/`). |

---

## Rutas del sitio y API

- **Frontend:** `/`, `/catalogo`, `/catalogo/[slug]`, `/como-comprar`, `/cotizar`, `/preguntas-frecuentes`, `/buscar`, `/legal/[slug]`, y resolvedor de redirecciones `/[...slug]`.
- **CMS y API:** `/admin`, `/api/[...slug]` (REST), `/api/graphql` (GraphQL), `/api/mcp` (MCP), `/api/quotes` (POST cotizaciones validadas).

## Assets de marca

Consulta `public/brand/README.md` para reemplazar los logotipos SVG (`22:6.5`), agregar las fuentes `GothamBlack.woff2` / `GothamBook.woff2` en `public/fonts/` o cargar fotos reales directamente desde `/admin`.

---

## Despliegue en Vercel, Cloudflare R2 y Vercel Analytics

El proyecto está configurado para desplegarse en **Vercel** (proyecto vinculado `hamsco` en `.vercel/project.json`) con **Vercel Web Analytics** y almacenamiento de objetos en **Cloudflare R2** (`@payloadcms/storage-s3`).

### 1. Variables de entorno en Vercel (Project Settings → Environment Variables)

| Variable | Requerida | Descripción |
| :--- | :--- | :--- |
| `DATABASE_URI` *(o `POSTGRES_URL` / `DATABASE_URL`)* | Sí | Conexión PostgreSQL (Neon, Supabase o Vercel Storage). |
| `PAYLOAD_SECRET` | Sí | Clave secreta aleatoria de ≥32 caracteres (`openssl rand -hex 32`). |
| `NEXT_PUBLIC_SITE_URL` | Sí (Prod) | Dominio público canónico (ej. `https://hamsco.com.mx`). En previews usa `VERCEL_URL` automáticamente. |
| `R2_BUCKET` | Recomendada | Nombre del bucket en Cloudflare R2 (ej. `hamsco-media`). Sin credenciales R2, en local se usa `media/`. |
| `R2_ACCOUNT_ID` *(o `R2_ENDPOINT`)* | Recomendada | Account ID de Cloudflare (construye `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`) o endpoint S3 explícito. |
| `R2_ACCESS_KEY_ID` | Recomendada | Access Key ID del API Token de Cloudflare R2 (permiso *Object Read & Write*). |
| `R2_SECRET_ACCESS_KEY` | Recomendada | Secret Access Key del API Token de Cloudflare R2. |
| `R2_PUBLIC_URL` | Recomendada (Prod) | Dominio público del bucket (Custom Domain ej. `https://media.hamsco.com.mx` o subdominio `https://pub-*.r2.dev`). Si se omite, Payload sirve los archivos vía proxy interno. |
| `R2_PREFIX` | Opcional | Carpeta prefijo dentro del bucket (ej. `multimedia`). |
| `NEXT_PUBLIC_GTAG_ID` | Opcional | ID de Google Analytics / GTM (`G-...` / `GTM-...`), gestionado vía `c15t`. |

### 2. Activar Vercel Web Analytics

1. Abre tu proyecto en el dashboard de Vercel → pestaña **Analytics** → **Enable**.
2. El paquete `@vercel/analytics` ya está integrado en `src/components/VercelAnalytics.tsx` y montado en `src/app/(frontend)/layout.tsx` (excluye `/admin` y `/api`, funciona sin cookies).
3. Eventos personalizados sin PII registrados con `track()` (activos en plan Pro/Enterprise): `quote_submitted` y `whatsapp_click`.

### 3. Almacenamiento multimedia (Cloudflare R2)

- `@payloadcms/storage-s3` se activa automáticamente cuando existen `R2_BUCKET`, `R2_ACCOUNT_ID` (o `R2_ENDPOINT`), `R2_ACCESS_KEY_ID` y `R2_SECRET_ACCESS_KEY`, con `clientUploads: true` para subir archivos directo desde el navegador a R2 y evitar el límite de 4.5 MB de Vercel.
- En Cloudflare Dashboard → **R2** → tu bucket → **Settings → CORS Policy**, agrega esta política para permitir subidas directas desde `/admin`:

```json
[
  {
    "AllowedOrigins": [
      "https://hamsco.com.mx",
      "https://www.hamsco.com.mx",
      "http://localhost:3000"
    ],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

- Conecta un **Custom Domain** (ej. `media.hamsco.com.mx`) o habilita el subdominio público `r2.dev` en el bucket y colócalo en `R2_PUBLIC_URL` para servir imágenes directo desde la red de Cloudflare sin pasar por funciones serverless.

### 4. MTA-STS (RFC 8461)

La política MTA-STS se sirve sin redirecciones en `/.well-known/mta-sts.txt` (`src/app/.well-known/mta-sts.txt/route.ts`) con `Content-Type: text/plain; charset=utf-8` y finales de línea CRLF.

- **Variables opcionales en Vercel:**
  - `MTA_STS_MODE`: `testing` *(default recomendado al inicio)*, `enforce` o `none`.
  - `MTA_STS_MX`: servidores MX separados por coma (default Google Workspace para `hamsco.com.mx`: `aspmx.l.google.com,*.aspmx.l.google.com,*.googlemail.com,smtp.google.com`).
  - `MTA_STS_MAX_AGE`: vigencia en segundos (default: `604800` = 7 días; máx. RFC 8461: `31557600`).

- **Configuración DNS y dominio en Vercel:**
  1. En **Vercel → Settings → Domains**, agrega `mta-sts.hamsco.com.mx` asignado a Producción **sin redirección** (RFC 8461 prohíbe seguir redirects HTTP).
  2. Crea estos registros DNS en tu proveedor para `hamsco.com.mx`:

| Tipo | Host / Nombre | Valor |
| :--- | :--- | :--- |
| `CNAME` | `mta-sts` | `cname.vercel-dns.com` |
| `TXT` | `_mta-sts` | `v=STSv1; id=2026122801` |
| `TXT` | `_smtp._tls` | `v=TLSRPTv1; rua=mailto:webmaster@hamsco.com.mx` |

> **Activación gradual:** tras validar reportes TLS-RPT sin errores durante 1–2 semanas, cambia `MTA_STS_MODE=enforce` en Vercel y actualiza el `id` en `_mta-sts` (ej. `id=2027011501`) para forzar la renovación de caché en remitentes.

### 5. Comandos de despliegue CLI

```bash
# 1. Iniciar sesión en Vercel CLI (si tu sesión expiró)
vercel login

# 2. Sincronizar variables de entorno locales (opcional)
vercel env pull .env.local

# 3. Desplegar a producción
vercel --prod
```

> **Base de datos en producción:** ejecuta las migraciones de Payload (`pnpm payload migrate`) o siembra el catálogo inicial (`pnpm seed`) apuntando a tu PostgreSQL de producción antes o después del primer despliegue.
