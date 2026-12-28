# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Revendedores and *tiendas de saldos* (Mayoreo / full pallets) in Mexico looking to source verified, high-margin liquidation stock safely without getting scammed or stuck with undisclosed junk.
- **Secondary:**
  - *Emprendedores* / Menudeo buyers ordering smaller starter boxes (`cajas`) to test local resale demand before committing to full pallets.
  - Institutional / B2B buyers sourcing scheduled volume or corporate merchandise with formal CFDI invoicing.
- **Internal operators:** Hamsco sales and catalog staff (`administrador`, `editor`) managing lots, origins, categories, CMS pages, and quote leads in PayloadCMS (`/admin`).

## Product Purpose

**HAMSCO® — Hamsco Store México** (`hamsco.mx`) is a Mexican liquidation, overstock (*saldos*), and pallet wholesale storefront backed by PayloadCMS. It enables resellers, entrepreneurs, and corporate buyers to inspect available lots by origin, category, modality, condition, and estimated value, understand purchasing and shipping conditions, and request freight-aware quotes via web form or WhatsApp. Success means converting qualified Mayoreo, Menudeo, and Institucional inquiries into repeat buyers with clear expectations from inquiry through post-sale delivery.

## Positioning

Formal commercial reliability in an often-informal Mexican liquidation market: active **human posventa support** and **formal CFDI invoicing**, backing transparent pallet and lot listings rather than anonymous, no-accountability liquidation sales.

## Operating Context

- **Market & locale:** Spanish (`es-MX`), Mexican Peso (`MXN`), 5-digit Mexican postal codes (`CP`) for freight quoting, and LFPDPPP privacy compliance.
- **Buyer workflow:** Visitors browse `/catalogo` and `/catalogo/[slug]` (filtering by origin such as Costco, Amazon, Walmart, or Mixto; category; modality; and condition), review FAQs (`/preguntas-frecuentes`) and buying steps (`/como-comprar`), then submit a quote request (`/cotizar` or lot-level inquiry via `POST /api/quotes`) or open a prefilled WhatsApp conversation with lot reference and postal code.
- **Operator workflow:** Staff manage 9 Spanish PayloadCMS collections (`lotes`, `origenes`, `categorias`, `multimedia`, `cotizaciones`, `testimonios`, `preguntas-frecuentes`, `paginas`, `usuarios`) and 1 global (`configuracion-sitio`) at `/admin`, with drafts, SEO, site search (`/buscar`), redirects, Form Builder, CSV/JSON import/export, and MCP access (`/api/mcp`).

## Capabilities and Constraints

- **Confirmed technical architecture:** Next.js 16 App Router + PayloadCMS v3.97 + PostgreSQL (`@payloadcms/db-postgres`) + Tailwind CSS v4.
- **Core domain taxonomy:**
  - Modalities: `mayoreo`, `menudeo`, `institucional`.
  - Lot conditions: `nuevo-saldo`, `devolucion-revisada`, `empaque-danado`, `mixto-ab`.
  - Availability states: `disponible`, `ultimas-unidades`, `bajo-pedido`, `agotado`.
  - Pricing modes: fixed single price (`unico`) or min/max range (`rango`), plus optional retail value estimate (`valorRetail`) and estimated piece count (`piezasEstimadas`).
- **Lead capture constraint:** Privacy policy acceptance checkbox (`aceptoPrivacidad`) must remain unchecked by default; quote submission validates 5-digit postal codes server-side.
- **Explicitly undecided / unconfirmed operational facts (do not assume or hardcode as guarantees):**
  - Exact physical warehouse city/address, public showroom/pickup rules, and business hours.
  - Final production WhatsApp number, phone display, and official social media URLs.
  - Exact shipping coverage/SLA claims (e.g., dispatch times or 32-state guarantees) and pre-payment inspection policies beyond what is published in CMS.
  - Whether online cart/checkout will ever be added alongside WhatsApp and quote-form conversion.
  - Accessibility compliance standard (none formally established yet).

## Brand Commitments

- **Brand name:** `HAMSCO® — Hamsco Store México` (`hamsco.mx`).
- **Identity reference:** Existing `DESIGN.md` reflects the official *Manual de Identidad* (four brand pillars: calidad, buen precio, entrega puntual, atención posventa; logo safe zone and prohibited distortions). Treat `DESIGN.md` as the existing brand-identity constraint without altering it during product capture.
- **Official brand assets on hand:**
  - [hamsco-logo.svg](public/brand/hamsco-logo.svg) — horizontal color lockup (`22:6.5` aspect ratio).
  - [hamsco-logo-negative.svg](public/brand/hamsco-logo-negative.svg) — white negative lockup for dark backgrounds.
- **Pending brand asset:** Official `GothamBlack.woff2` and `GothamBook.woff2` font files are not yet present in `public/fonts/`.

## Evidence on Hand

- **Verified assets in repository:**
  - Official SVG logos at `public/brand/hamsco-logo.svg` and `public/brand/hamsco-logo-negative.svg`.
  - Live Next.js + PayloadCMS v3 data model and storefront routes (`/`, `/catalogo`, `/catalogo/[slug]`, `/como-comprar`, `/cotizar`, `/preguntas-frecuentes`, `/buscar`, `/servicios`, `/contacto`, `/legal/[slug]`, `/terminos-y-condiciones`).
- **Placeholders and absences (do NOT fabricate or present as verified proof):**
  - Demo data in `src/lib/fallback-data.ts` — including testimonials (`Carlos M.`, `Fernanda R.`, `Ing. Roberto G.`), metrics (`3 orígenes`, `100%`, `32 estados`, `24 h`), placeholder phone/WhatsApp (`5215500000000`), generic social links, warehouse address copy, and sample lots — are placeholders only.
  - Sample pallet images in `public/images/pallets/` are fallback visuals, not verified live inventory photography; real lot photos belong in PayloadCMS `multimedia`.
  - No verified customer testimonials, press mentions, unboxing photos, or live operational metrics are currently on hand.

## Product Principles

1. **Formalize the liquidation experience:** Lead with real commercial legitimacy — formal CFDI invoicing, transparent lot attributes (origin, condition, modality, price/retail range), and honest terms — rather than hype.
2. **Optimize for reseller evaluation first:** Make it fast for Mayoreo revendedores and *tiendas de saldos* to assess lot margin, piece count, condition, and freight feasibility while keeping Menudeo and Institucional paths clear.
3. **Human posventa over fake self-serve:** Guide high-consideration pallet inquiries into responsive human consultation (WhatsApp and structured quote intake with postal code and lot context) and post-sale follow-through.
4. **Never fabricate proof:** Clearly separate live CMS inventory and real warehouse assets from empty or fallback states; never invent testimonials, metrics, or guarantees.
