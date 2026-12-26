# Data Structure — Hamsco Store México (`hamsco.mx`)

Documento de referencia con todos los **tipos TypeScript**, **catálogos dinámicos administrables en `/admin`**, **colecciones de PayloadCMS** (propias, de plugins e internas), **globales** y **elementos/campos** del proyecto.

Fuentes de verdad:
- Configuración CMS: `src/payload.config.ts`
- Tipos generados por Payload: `src/payload-types.ts`
- Colecciones y globales: `src/collections/*.ts`, `src/globals/*.ts`
- Tipos de dominio frontend: `src/lib/format.ts`, `src/lib/fallback-data.ts`, `src/lib/payload.ts`, `src/lib/whatsapp.ts`, `src/components/DynamicCmsForm.tsx`

---

## 1. Tipos de Dominio y Enumeraciones (TypeScript)

### 1.1 Catálogos Dinámicos (Editables desde `/admin` → `catalog-options`)

Los **9 catálogos de negocio** ya NO son `ENUM` estáticos en PostgreSQL: se administran desde la colección **`catalog-options`** y se referencian mediante `relationship` con `filterOptions` por `group` + `active: true`. Se pueden añadir, renombrar, reordenar o desactivar sin tocar código ni correr migraciones.

| # | Grupo (`CatalogOptionGroup`) | Campo destino | Valores iniciales (`pnpm seed`) |
| :--- | :--- | :--- | :--- |
| 1 | `'origin'` | `lots.origin` | `costco`, `amazon`, `walmart`, `mixto` |
| 2 | `'modality'` | `lots.modality`, `quote-requests.modality` | `mayoreo`, `menudeo`, `institucional` |
| 3 | `'condition'` | `lots.condition` | `nuevo-saldo`, `devolucion-revisada`, `empaque-danado`, `mixto-grado-ab` |
| 4 | `'availability'` | `lots.availability` | `disponible`, `ultimas-unidades`, `bajo-pedido`, `agotado` |
| 5 | `'buyer-type'` | `testimonials.buyerType` | `revendedor`, `tienda`, `menudeo`, `institucional` |
| 6 | `'faq-topic'` | `faqs.topic` | `compras`, `envios`, `pagos`, `garantia` |
| 7 | `'budget-range'` | `quote-requests.budgetRange` | `menos-10k`, `10k-25k`, `25k-60k`, `mas-60k` |
| 8 | `'quote-status'` | `quote-requests.status` | `nueva`, `contactada`, `cotizada`, `cerrada` |
| 9 | `'social-platform'` | `site-settings.socialLinks[].platform` | `facebook`, `instagram`, `tiktok`, `youtube` |

### 1.2 Tipos Unión Estáticos (Sistema, Seguridad y Plugins)

Se mantienen estáticos porque controlan protocolos, permisos o esquema interno de plugins:

| # | Tipo | Valores permitidos | Uso |
| :--- | :--- | :--- | :--- |
| 1 | `CatalogOptionGroup` | `'origin' \| 'modality' \| 'condition' \| 'availability' \| 'buyer-type' \| 'faq-topic' \| 'budget-range' \| 'quote-status' \| 'social-platform'` | Agrupador de opciones dinámicas en `catalog-options.group`. |
| 2 | `CatalogBadgeTone` | `'neutral' \| 'amber' \| 'amber-deep' \| 'slate' \| 'muted'` | Tono visual alineado a `DESIGN.md` en `catalog-options.badgeTone`. |
| 3 | `UserRole` | `'admin' \| 'editor'` | Rol de acceso en `users.role`. |
| 4 | `RedirectType` | `'301' \| '302'` | Código HTTP en `redirects.type`. |
| 5 | `ExportFormat` | `'csv' \| 'json'` | Formato de exportación en `exports.format`. |
| 6 | `ImportMode` | `'create' \| 'update' \| 'upsert'` | Estrategia en `imports.importMode`. |
| 7 | `ImportStatus` | `'pending' \| 'completed' \| 'partial' \| 'failed'` | Estado en `imports.status`. |
| 8 | `FormFieldBlockType` | `'text' \| 'textarea' \| 'select' \| 'email' \| 'state' \| 'country' \| 'checkbox' \| 'number' \| 'message' \| 'date'` | Bloques de Form Builder en `forms.fields[].blockType`. |

### 1.3 Interfaces de Capa Frontend / Aplicación

| # | Interfaz | Archivo | Elementos que la integran |
| :--- | :--- | :--- | :--- |
| 1 | `CatalogOptionItem` | `src/lib/format.ts` | `id`, `group: CatalogOptionGroup`, `slug`, `label`, `badgeTone: CatalogBadgeTone`, `description?`, `active`, `sortOrder` |
| 2 | `MediaItem` | `src/lib/fallback-data.ts` | `url: string`, `alt: string`, `caption?: string \| null` |
| 3 | `SeoMeta` | `src/lib/fallback-data.ts` | `title?: string \| null`, `description?: string \| null`, `image?: MediaItem \| null` |
| 4 | `BreadcrumbItem` | `src/lib/fallback-data.ts` | `label: string`, `url: string` |
| 5 | `CategoryItem` | `src/lib/fallback-data.ts` | `id`, `name`, `slug`, `description?`, `breadcrumbs?: BreadcrumbItem[]` |
| 6 | `LotItem` | `src/lib/fallback-data.ts` | `id`, `title`, `sku?`, `slug`, `category: CategoryItem`, `origin: CatalogOptionItem`, `modality: CatalogOptionItem`, `condition: CatalogOptionItem`, `availability: CatalogOptionItem`, `featured`, `priceMin`, `priceMax?`, `retailValueEstimate?`, `estimatedPiecesMin?`, `estimatedPiecesMax?`, `shortDescription`, `description?`, `highlights`, `purchaseConditions?`, `coverImage?`, `gallery`, `whatsappCustomMessage?`, `meta?` |
| 7 | `TestimonialItem` | `src/lib/fallback-data.ts` | `id`, `authorName`, `city`, `buyerType`, `buyerTypeSlug?`, `rating`, `quote`, `purchasedLotSummary?`, `photo?` |
| 8 | `FaqItem` | `src/lib/fallback-data.ts` | `id`, `question`, `answer`, `topic: CatalogOptionItem` |
| 9 | `LegalPageItem` | `src/lib/fallback-data.ts` | `id`, `title`, `slug`, `summary?`, `content`, `updatedAt?`, `meta?` |
| 10 | `SiteSettingsData` | `src/lib/fallback-data.ts` | `brandName`, `tagline`, `announcementBar`, `logoLightUrl?`, `logoNegativeUrl?`, `whatsappNumber`, `whatsappDefaultMessage`, `phoneDisplay`, `email`, `warehouseAddress`, `businessHours`, `socialLinks: { platform, platformSlug, url }[]` |
| 11 | `HomePageData` | `src/lib/fallback-data.ts` | `hero`, `metrics`, `pillars`, `howToBuySteps`, `closingBanner`, `meta?` |
| 12 | `SearchResultItem` | `src/lib/payload.ts` | `id`, `title`, `summary`, `collection`, `href`, `origin?` |
| 13 | `WhatsAppContext` | `src/lib/whatsapp.ts` | `phone?`, `defaultMessage?`, `lotTitle?`, `sku?`, `origin?`, `category?`, `budget?`, `postalCode?`, `customMessage?` |
| 14 | `CmsFormField` / `CmsFormConfig` | `src/components/DynamicCmsForm.tsx` | Configuración y bloques renderizados desde Form Builder |
| 15 | `QuotePayload` | `src/app/(frontend)/api/quotes/route.ts` | Payload de entrada `POST /api/quotes` |

---

## 2. Colecciones Propias de PayloadCMS (9)

> Todas las colecciones incluyen los campos base: `id: number`, `createdAt: string`, `updatedAt: string`.

### 1. `catalog-options` — Catálogos y Opciones (`CatalogOption`)
- **Archivo:** `src/collections/CatalogOptions.ts` · **Grupo:** `Catálogos / Opciones` · **Lectura pública:** Sí · **Plugins:** Import/Export (CSV/JSON), MCP (CRUD).
1. `group` (`select`, requerido) — Grupo del catálogo (`origin`, `modality`, `condition`, `availability`, `buyer-type`, `faq-topic`, `budget-range`, `quote-status`, `social-platform`).
2. `label` (`text`, requerido) — Texto visible en Admin y frontend.
3. `slug` (`text`, requerido) — Clave URL/filtro autogenerada desde `label`.
4. `key` (`text`, único, requerido, solo lectura) — Compuesto automático `${group}:${slug}` para unicidad por grupo.
5. `badgeTone` (`select`, default `'neutral'`) — `neutral | amber | amber-deep | slate | muted`.
6. `sortOrder` (`number`, default `0`) — Orden de despliegue.
7. `active` (`checkbox`, default `true`) — Controla visibilidad sin romper registros existentes.
8. `description` (`textarea`, opcional) — Texto breve para tarjetas de portada/modalidades.

### 2. `lots` — Lotes y Pallets (`Lot`)
- **Archivo:** `src/collections/Lots.ts` · **Grupo:** `Catálogo` · **Lectura pública:** Sí · **Plugins:** SEO, Search (prioridad 20), Import/Export (CSV/JSON), MCP (CRUD), Redirects.
1. `title` (`text`, requerido) — Nombre comercial del lote o pallet.
2. `sku` (`text`, único, opcional) — Código SKU.
3. `slug` (`text`, único, requerido) — Slug URL autogenerado desde `title`.
4. `category` (`relationship -> categories`, requerido) — Categoría asignada.
5. `origin` (`relationship -> catalog-options`, requerido, filtro `group = 'origin' & active = true`) — Origen dinámico.
6. `modality` (`relationship -> catalog-options`, requerido, filtro `group = 'modality' & active = true`) — Modalidad dinámica.
7. `condition` (`relationship -> catalog-options`, requerido, filtro `group = 'condition' & active = true`) — Condición dinámica.
8. `availability` (`relationship -> catalog-options`, requerido, filtro `group = 'availability' & active = true`) — Disponibilidad dinámica.
9. `featured` (`checkbox`, default `false`) — Destacar en inicio.
10. `priceMin` (`number`, requerido, `min: 0`) — Precio desde (MXN).
11. `priceMax` (`number`, opcional, `min: 0`) — Precio hasta (MXN).
12. `retailValueEstimate` (`number`, opcional, `min: 0`) — Valor retail estimado (MXN).
13. `estimatedPiecesMin` (`number`, opcional, `min: 1`) — Piezas mínimas aprox.
14. `estimatedPiecesMax` (`number`, opcional, `min: 1`) — Piezas máximas aprox.
15. `shortDescription` (`textarea`, requerido) — Resumen comercial.
16. `description` (`richText` Lexical, opcional) — Descripción extendida.
17. `highlights` (`array`, opcional) — `{ id?, text: text (requerido) }`.
18. `purchaseConditions` (`textarea`, opcional) — Condiciones transparentes de compra.
19. `coverImage` (`upload -> media`, opcional) — Foto principal.
20. `gallery` (`array`, opcional) — `{ id?, image: upload -> media (requerido), caption?: text }`.
21. `whatsappCustomMessage` (`text`, opcional) — Mensaje prellenado WhatsApp.
22. `meta` (`group`, SEO) — `{ title?, description?, image?: upload -> media }`.

### 3. `categories` — Categorías (`Category`)
- **Archivo:** `src/collections/Categories.ts` · **Grupo:** `Catálogo` · **Lectura pública:** Sí · **Plugins:** Nested Docs, Search (prioridad 15), Import/Export (CSV/JSON), MCP (CRUD), Redirects.
1. `name` (`text`, requerido)
2. `slug` (`text`, único, requerido)
3. `description` (`textarea`, opcional)
4. `sortOrder` (`number`, default `0`)
5. `parent` (`relationship -> categories`, Nested Docs)
6. `breadcrumbs` (`array`, Nested Docs) — `{ id?, doc: relationship -> categories, url, label }`

### 4. `media` — Multimedia (`Media`)
- **Archivo:** `src/collections/Media.ts` · **Grupo:** `Contenido` · **Lectura pública:** Sí · **Upload:** `media/`, MIME `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`.
1. `alt` (`text`, requerido) — Texto alternativo SEO.
2. `caption` (`text`, opcional) — Pie de foto.
3. Metadatos de archivo (`url`, `thumbnailURL`, `filename`, `mimeType`, `filesize`, `width`, `height`, `focalX`, `focalY`).
4. `sizes` (`sharp`): `thumbnail` (`480×360`), `card` (`800×600`), `hero` (`1600×auto`).

### 5. `testimonials` — Testimonios y Prueba Social (`Testimonial`)
- **Archivo:** `src/collections/Testimonials.ts` · **Grupo:** `Contenido` · **Lectura pública:** Sí · **Plugins:** Import/Export (CSV/JSON), MCP (CRUD).
1. `authorName` (`text`, requerido)
2. `city` (`text`, requerido)
3. `buyerType` (`relationship -> catalog-options`, filtro `group = 'buyer-type' & active = true`)
4. `rating` (`number`, requerido, `1..5`, default `5`)
5. `quote` (`textarea`, requerido)
6. `purchasedLotSummary` (`text`, opcional)
7. `photo` (`upload -> media`, opcional)

### 6. `faqs` — Preguntas Frecuentes (`Faq`)
- **Archivo:** `src/collections/Faqs.ts` · **Grupo:** `Contenido` · **Lectura pública:** Sí · **Plugins:** Search (prioridad 10), Import/Export (CSV/JSON), MCP (CRUD).
1. `question` (`text`, requerido)
2. `answer` (`textarea`, requerido)
3. `topic` (`relationship -> catalog-options`, filtro `group = 'faq-topic' & active = true`)
4. `sortOrder` (`number`, default `0`)

### 7. `legal-pages` — Páginas Legales (`LegalPage`)
- **Archivo:** `src/collections/LegalPages.ts` · **Grupo:** `Contenido` · **Lectura pública:** Sí · **Plugins:** SEO, Search (prioridad 5), MCP (`find`, `update`), Redirects.
1. `title` (`text`, requerido)
2. `slug` (`text`, único, requerido)
3. `summary` (`textarea`, opcional)
4. `content` (`richText` Lexical, requerido)
5. `meta` (`group`, SEO) — `{ title?, description?, image?: upload -> media }`

### 8. `quote-requests` — Solicitudes de Cotización (`QuoteRequest`)
- **Archivo:** `src/collections/QuoteRequests.ts` · **Grupo:** `Ventas` · **Acceso:** Solo usuarios autenticados (creación pública validada en `POST /api/quotes`). · **Plugins:** Import/Export (solo export), MCP (`find`, `update`).
1. `name` (`text`, requerido)
2. `phone` (`text`, requerido)
3. `email` (`email`, opcional)
4. `postalCode` (`text`, requerido)
5. `modality` (`relationship -> catalog-options`, filtro `group = 'modality' & active = true`)
6. `budgetRange` (`relationship -> catalog-options`, filtro `group = 'budget-range' & active = true`)
7. `categoryInterest` (`text`, opcional)
8. `lotReference` (`text`, opcional)
9. `notes` (`textarea`, opcional)
10. `privacyAccepted` (`checkbox`, requerido)
11. `status` (`relationship -> catalog-options`, filtro `group = 'quote-status' & active = true`)

### 9. `users` — Usuarios (`User`)
- **Archivo:** `src/collections/Users.ts` · **Grupo:** `Administración` · **Auth:** Activa.
1. `email` (`email`, requerido, auth)
2. `password` (`text`, requerido, auth + metadatos de sesión/seguridad)
3. `name` (`text`, requerido)
4. `role` (`select`, requerido, default `'editor'`) — `admin | editor`

---

## 3. Colecciones Generadas por Plugins (7)

10. **`forms`** (*Form Builder*): `title`, `fields` (bloques `text`, `textarea`, `select`, `email`, `number`, `checkbox`, `date`, `state`, `country`, `message`), `submitButtonLabel`, `confirmationType`, `confirmationMessage`, `redirect`, `emails`.
11. **`form-submissions`** (*Form Builder*): `form` (`relationship -> forms`), `submissionData` (`{ field, value }[]`).
12. **`exports`** (*Import/Export*): `name`, `format` (`csv | json`), `collectionSlug`, `selectionToUse`, `fields`, `limit`, `page`, `sort`, `sortOrder`, `drafts`, `where` + metadatos de archivo upload.
13. **`imports`** (*Import/Export*): `collectionSlug`, `importMode` (`create | update | upsert`), `matchField`, `status`, `summary` (`imported`, `updated`, `total`, `issues`, `issueDetails`) + archivo upload.
14. **`redirects`** (*Redirects*): `from`, `to` (`type`, `reference: lots | categories | legal-pages`, `url`), `type` (`301 | 302`).
15. **`search`** (*Search*): `title`, `priority`, `doc` (`lots | categories | faqs | legal-pages`), `slug`, `summary`, `origin`.
16. **`payload-mcp-api-keys`** (*MCP*): `user`, `label`, `description`, permisos CRUD (`lots`, `categories`, `catalogOptions`, `faqs`, `testimonials`), permisos `find/update` (`legalPages`, `quoteRequests`, `siteSettings`, `homePage`), `enableAPIKey`, `apiKey`.

---

## 4. Colecciones Internas de PayloadCMS (5)

17. `payload-kv` (`key`, `data`)
18. `payload-jobs` (`input`, `taskStatus`, `completedAt`, `totalTried`, `hasError`, `error`, `log`, `taskSlug`, `queue`, `waitUntil`, `processing`)
19. `payload-locked-documents` (`document`, `globalSlug`, `user`)
20. `payload-preferences` (`user`, `key`, `value`)
21. `payload-migrations` (`name`, `batch`)

---

## 5. Globales (2)

### 1. `site-settings` — Configuración del Sitio (`SiteSetting`)
1. `brandName` (`text`, requerido)
2. `tagline` (`text`)
3. `announcementBar` (`text`)
4. `logoLight` (`upload -> media`)
5. `logoNegative` (`upload -> media`)
6. `whatsappNumber` (`text`, requerido)
7. `whatsappDefaultMessage` (`text`)
8. `phoneDisplay` (`text`)
9. `email` (`email`)
10. `warehouseAddress` (`text`)
11. `businessHours` (`text`)
12. `socialLinks` (`array`) — `{ id?, platform: relationship -> catalog-options (group = 'social-platform'), url: text }`.

### 2. `home-page` — Página de Inicio (`HomePage`)
1. `hero` (`group`): `badge`, `title` (requerido), `subtitle`, `primaryCtaLabel`, `secondaryCtaLabel`, `heroImage` (`upload -> media`).
2. `metrics` (`array`, máx. 4): `{ value, label }`.
3. `pillars` (`array`, máx. 4): `{ title, description }`.
4. `howToBuySteps` (`array`, máx. 5): `{ stepNumber, title, description }`.
5. `closingBanner` (`group`): `title`, `description`, `ctaLabel`.
6. `meta` (`group`, SEO): `title`, `description`, `image` (`upload -> media`).

---

## 6. Diagrama de Relaciones Principales

```mermaid
erDiagram
    CATALOG_OPTIONS ||--o{ LOTS : "origin / modality / condition / availability"
    CATALOG_OPTIONS ||--o{ TESTIMONIALS : "buyerType"
    CATALOG_OPTIONS ||--o{ FAQS : "topic"
    CATALOG_OPTIONS ||--o{ QUOTE_REQUESTS : "modality / budgetRange / status"
    CATALOG_OPTIONS ||--o{ SITE_SETTINGS : "socialLinks.platform"
    CATEGORIES ||--o{ CATEGORIES : "parent (Nested Docs)"
    CATEGORIES ||--o{ LOTS : "category"
    MEDIA ||--o{ LOTS : "coverImage / gallery / meta.image"
    MEDIA ||--o{ TESTIMONIALS : "photo"
    MEDIA ||--o{ LEGAL_PAGES : "meta.image"
    MEDIA ||--o{ SITE_SETTINGS : "logoLight / logoNegative"
    MEDIA ||--o{ HOME_PAGE : "heroImage / meta.image"
    FORMS ||--o{ FORM_SUBMISSIONS : "form"
    USERS ||--o{ PAYLOAD_MCP_API_KEYS : "user"
    LOTS ||--o{ SEARCH : "doc"
    CATEGORIES ||--o{ SEARCH : "doc"
    FAQS ||--o{ SEARCH : "doc"
    LEGAL_PAGES ||--o{ SEARCH : "doc"
    LOTS ||--o{ REDIRECTS : "to.reference"
    CATEGORIES ||--o{ REDIRECTS : "to.reference"
    LEGAL_PAGES ||--o{ REDIRECTS : "to.reference"
```
