import type { CatalogBadgeTone, CatalogOptionGroup, CatalogOptionItem } from './format'

export interface MediaItem {
  url: string
  alt: string
  caption?: string | null
}

export interface SeoMeta {
  title?: string | null
  description?: string | null
  image?: MediaItem | null
}

export interface BreadcrumbItem {
  label: string
  url: string
}

export interface CategoryItem {
  id: string | number
  name: string
  slug: string
  description?: string | null
  breadcrumbs?: BreadcrumbItem[]
}

export interface LotItem {
  id: string | number
  title: string
  sku?: string | null
  slug: string
  category: CategoryItem
  origin: CatalogOptionItem
  modality: CatalogOptionItem
  condition: CatalogOptionItem
  availability: CatalogOptionItem
  featured: boolean
  pricingMode: 'unico' | 'rango'
  price?: number | null
  priceMin: number
  priceMax?: number | null
  retailValueEstimate?: number | null
  estimatedPieces?: string | null
  estimatedPiecesMin?: number | null
  estimatedPiecesMax?: number | null
  shortDescription: string
  description?: unknown
  highlights: { text: string }[]
  purchaseConditions?: string | null
  coverImage?: MediaItem | null
  gallery: { image: MediaItem; caption?: string | null }[]
  whatsappCustomMessage?: string | null
  meta?: SeoMeta | null
}

export interface TestimonialItem {
  id: string | number
  authorName: string
  city: string
  buyerType: string
  buyerTypeSlug?: string
  rating: number
  quote: string
  purchasedLotSummary?: string | null
  photo?: MediaItem | null
}

export interface FaqItem {
  id: string | number
  question: string
  answer: string
  topic: CatalogOptionItem
}

export interface LegalPageItem {
  id: string | number
  title: string
  slug: string
  summary?: string | null
  content: unknown
  updatedAt?: string
  meta?: SeoMeta | null
}

export type PortadaElementBlock =
  | {
      blockType: 'destacado'
      texto: string
    }
  | {
      blockType: 'accesoRapido'
      etiqueta: string
      url: string
    }
  | {
      blockType: 'indicadorScroll'
      texto: string
    }
  | {
      blockType: 'pieImagen'
      textoIzquierda: string
      textoDerecha?: string | null
    }

export type PageBlockItem =
  | {
      blockType: 'portada'
      etiqueta?: string | null
      encabezado: string
      subtitulo?: string | null
      botonPrimarioTexto?: string | null
      botonPrimarioUrl?: string | null
      botonSecundarioTexto?: string | null
      botonSecundarioUrl?: string | null
      mensajeWhatsapp?: string | null
      imagen?: MediaItem | null
      elementosPortada?: PortadaElementBlock[]
    }
  | {
      blockType: 'contenido'
      encabezado?: string | null
      estilo?: 'normal' | 'aviso'
      cuerpo: unknown
    }
  | {
      blockType: 'metricas'
      elementos: { valor: string; etiqueta: string }[]
    }
  | {
      blockType: 'pilares'
      etiqueta?: string | null
      encabezado?: string | null
      subtitulo?: string | null
      elementos: {
        etiqueta?: string | null
        titulo: string
        descripcion: string
        enlaceTexto?: string | null
        enlaceUrl?: string | null
        imagen?: MediaItem | null
      }[]
    }
  | {
      blockType: 'pasos'
      etiqueta?: string | null
      encabezado?: string | null
      subtitulo?: string | null
      elementos: {
        numero?: string | null
        titulo: string
        descripcion: string
        imagen?: MediaItem | null
      }[]
    }
  | {
      blockType: 'lotesDestacados'
      etiqueta?: string | null
      encabezado: string
      subtitulo?: string | null
      soloDestacados?: boolean
      limite?: number
    }
  | {
      blockType: 'testimonios'
      etiqueta?: string | null
      encabezado: string
      limite?: number
    }
  | {
      blockType: 'preguntasFrecuentes'
      etiqueta?: string | null
      encabezado: string
      tema?: string
      limite?: number
      elementosPersonalizados?: { pregunta: string; respuesta: string }[]
    }
  | {
      blockType: 'llamadoAccion'
      encabezado: string
      descripcion?: string | null
      botonTexto?: string | null
      botonUrl?: string | null
      botonSecundarioTexto?: string | null
      botonSecundarioUrl?: string | null
      mensajeWhatsapp?: string | null
      tema?: 'claro' | 'marino'
    }
  | {
      blockType: 'formulario'
      etiqueta?: string | null
      encabezado?: string | null
      introduccion?: string | null
      formulario: unknown
    }

export type PageType = 'inicio' | 'nosotros' | 'servicios' | 'contacto' | 'legal'

export interface CmsPageItem {
  id: string | number
  title: string
  slug: string
  tipo: PageType
  summary?: string | null
  secciones: PageBlockItem[]
  mostrarEnMenu?: boolean
  mostrarEnPie?: boolean
  orden?: number
  updatedAt?: string
  meta?: SeoMeta | null
}

export interface SiteSettingsData {
  brandName: string
  tagline: string
  announcementBar: string
  logoLightUrl?: string | null
  logoNegativeUrl?: string | null
  whatsappNumber: string
  whatsappDefaultMessage: string
  phoneDisplay: string
  email: string
  warehouseAddress: string
  businessHours: string
  gtagId?: string | null
  socialLinks: { platform: string; platformSlug: string; url: string }[]
}

export interface HomePageData {
  hero: {
    badge: string
    title: string
    subtitle: string
    primaryCtaLabel: string
    secondaryCtaLabel: string
    heroImage?: MediaItem | null
  }
  metrics: { value: string; label: string }[]
  pillars: { title: string; description: string }[]
  howToBuySteps: { stepNumber: string; title: string; description: string }[]
  closingBanner: {
    title: string
    description: string
    ctaLabel: string
  }
  meta?: SeoMeta | null
}

function makeOption(
  group: CatalogOptionGroup,
  slug: string,
  label: string,
  sortOrder: number,
  badgeTone: CatalogBadgeTone = 'neutral',
  description?: string,
): CatalogOptionItem {
  return {
    id: `${group}:${slug}`,
    group,
    slug,
    label,
    badgeTone,
    description: description ?? null,
    active: true,
    sortOrder,
  }
}

export const FALLBACK_CATALOG_OPTIONS: CatalogOptionItem[] = [
  // Orígenes (colección `origenes`)
  makeOption(
    'origin',
    'costco',
    'Origen Costco',
    1,
    'neutral',
    'Hogar, cocina, temporada y marcas premium con alta demanda de reventa.',
  ),
  makeOption(
    'origin',
    'amazon',
    'Origen Amazon',
    2,
    'neutral',
    'Electrónica, gadgets, accesorios y gran variedad de piezas por caja.',
  ),
  makeOption(
    'origin',
    'walmart',
    'Origen Walmart',
    3,
    'neutral',
    'Ferretería, mercancía general, hogar y artículos de rotación diaria.',
  ),
  makeOption(
    'origin',
    'mixto',
    'Mixto Retail USA/MX',
    4,
    'neutral',
    'Selección combinada de saldos y sobreinventarios de múltiples cadenas.',
  ),

  // Modalidades (select nativo)
  makeOption(
    'modality',
    'mayoreo',
    'Mayoreo (Pallets)',
    1,
    'amber',
    'Tarimas emplayadas completas con alto margen de utilidad para tiendas de saldos y revendedores.',
  ),
  makeOption(
    'modality',
    'menudeo',
    'Menudeo (Cajas/Piezas)',
    2,
    'neutral',
    'Lotes accesibles y cajas seleccionadas para probar demanda sin invertir en un pallet completo.',
  ),
  makeOption(
    'modality',
    'institucional',
    'Institucional / Empresas',
    3,
    'slate',
    'Abastecimiento a medida, volumen programado, atención ejecutiva y facturación CFDI.',
  ),

  // Condiciones (select nativo)
  makeOption('condition', 'nuevo-saldo', 'Nuevo / Sobreinventario', 1, 'slate'),
  makeOption('condition', 'devolucion-revisada', 'Devolución revisada', 2, 'neutral'),
  makeOption('condition', 'empaque-danado', 'Empaque dañado (nuevo)', 3, 'amber'),
  makeOption('condition', 'mixto-ab', 'Mixto Grado A/B', 4, 'neutral'),

  // Disponibilidad (select nativo)
  makeOption('availability', 'disponible', 'Disponible', 1, 'neutral'),
  makeOption('availability', 'ultimas-unidades', 'Últimas unidades', 2, 'amber-deep'),
  makeOption('availability', 'bajo-pedido', 'Bajo pedido', 3, 'slate'),
  makeOption('availability', 'agotado', 'Agotado', 4, 'muted'),

  // Tipos de comprador (select nativo)
  makeOption('buyer-type', 'revendedor', 'Revendedor / Mayorista', 1, 'neutral'),
  makeOption('buyer-type', 'tienda', 'Tienda física / Local', 2, 'neutral'),
  makeOption('buyer-type', 'menudeo', 'Comprador menudeo', 3, 'neutral'),
  makeOption('buyer-type', 'institucional', 'Cliente institucional', 4, 'slate'),

  // Temas FAQ (select nativo)
  makeOption('faq-topic', 'compras', 'Compras y lotes', 1, 'amber'),
  makeOption('faq-topic', 'envios', 'Envíos y logística', 2, 'slate'),
  makeOption('faq-topic', 'pagos', 'Pagos y facturación', 3, 'neutral'),
  makeOption('faq-topic', 'garantia', 'Garantía y posventa', 4, 'neutral'),

  // Rangos de presupuesto (select nativo)
  makeOption('budget-range', 'menos-10k', 'Menos de $10,000 MXN', 1, 'neutral'),
  makeOption('budget-range', '10k-25k', '$10,000 – $25,000 MXN', 2, 'neutral'),
  makeOption('budget-range', '25k-60k', '$25,000 – $60,000 MXN', 3, 'neutral'),
  makeOption('budget-range', 'mas-60k', 'Más de $60,000 MXN', 4, 'neutral'),

  // Estados comerciales de cotización (select nativo)
  makeOption('quote-status', 'nueva', 'Nueva', 1, 'amber'),
  makeOption('quote-status', 'contactada', 'Contactada por WhatsApp', 2, 'slate'),
  makeOption('quote-status', 'cotizada', 'Cotización enviada', 3, 'amber-deep'),
  makeOption('quote-status', 'cerrada', 'Cerrada', 4, 'muted'),

  // Redes sociales (select nativo)
  makeOption('social-platform', 'instagram', 'Instagram', 1, 'neutral'),
  makeOption('social-platform', 'facebook', 'Facebook', 2, 'neutral'),
  makeOption('social-platform', 'tiktok', 'TikTok', 3, 'neutral'),
  makeOption('social-platform', 'google-business', 'Google My Business', 4, 'neutral'),
  makeOption('social-platform', 'google-maps', 'Maps', 5, 'neutral'),
  makeOption('social-platform', 'youtube', 'YouTube', 6, 'neutral'),
  makeOption('social-platform', 'whatsapp', 'WhatsApp', 7, 'neutral'),
  makeOption('social-platform', 'linkedin', 'LinkedIn', 8, 'neutral'),
  makeOption('social-platform', 'x', 'X (Twitter)', 9, 'neutral'),
  makeOption('social-platform', 'otra', 'Enlace', 10, 'neutral'),
]

export function getFallbackOption(
  group: CatalogOptionGroup,
  slug: string,
): CatalogOptionItem {
  const normalizedSlug = slug === 'mixto-grado-ab' ? 'mixto-ab' : slug
  return (
    FALLBACK_CATALOG_OPTIONS.find((o) => o.group === group && o.slug === normalizedSlug) ||
    makeOption(group, normalizedSlug, normalizedSlug, 99)
  )
}

export const FALLBACK_SITE_SETTINGS: SiteSettingsData = {
  brandName: 'HAMSCO® — Hamsco Store México',
  tagline: 'Pallets, saldos y liquidaciones con facturación CFDI y atención posventa en México',
  announcementBar:
    'Mayoreo, menudeo y abastecimiento institucional · Facturación CFDI y atención posventa humana',
  logoLightUrl: null,
  logoNegativeUrl: null,
  whatsappNumber: '',
  whatsappDefaultMessage:
    'Hola Hamsco, quiero recibir disponibilidad y cotización de pallets y lotes activos.',
  phoneDisplay: '',
  email: 'ventas@hamsco.com.mx',
  warehouseAddress: '',
  businessHours: '',
  gtagId: null,
  socialLinks: [
    {
      platform: 'Instagram',
      platformSlug: 'instagram',
      url: 'https://www.instagram.com/hamscostore/',
    },
    {
      platform: 'Facebook',
      platformSlug: 'facebook',
      url: 'https://www.facebook.com/hamscostore/',
    },
    {
      platform: 'TikTok',
      platformSlug: 'tiktok',
      url: 'https://www.tiktok.com/@hamscostore',
    },
    {
      platform: 'Google My Business',
      platformSlug: 'google-business',
      url: 'https://share.google/heTu57d268GkiUZHG',
    },
    {
      platform: 'Maps',
      platformSlug: 'google-maps',
      url: 'https://maps.app.goo.gl/DRg5f1y3sWz2N9Us9',
    },
  ],
}

export const FALLBACK_HOME_PAGE: HomePageData = {
  hero: {
    badge: 'Mayoreo · Menudeo · Institucional',
    title: 'Pallets de liquidación y mayoreo en México',
    subtitle:
      'Lotes de Costco, Amazon y Walmart con condición declarada, factura CFDI y posventa humana.',
    primaryCtaLabel: 'Solicitar cotización',
    secondaryCtaLabel: 'Explorar catálogo de pallets',
    heroImage: null,
  },
  metrics: [
    { value: 'CFDI', label: 'Facturación fiscal disponible para comercios y empresas' },
    { value: '3', label: 'Modalidades: mayoreo, menudeo e institucional' },
    { value: 'CP', label: 'Flete cotizado a tu código postal antes de comprar' },
    { value: 'Posventa', label: 'Acompañamiento humano antes y después de tu entrega' },
  ],
  pillars: [
    {
      title: 'Facturación CFDI formal',
      description: 'Respaldo fiscal claro para comercios, revendedores y empresas.',
    },
    {
      title: 'Condición y origen declarados',
      description: 'Saldo nuevo, empaque dañado, devolución revisada o grado A/B.',
    },
    {
      title: 'Cotización por código postal',
      description: 'Calculamos flete exacto a tu CP antes de confirmar pago.',
    },
    {
      title: 'Atención posventa humana',
      description: 'Asesoría directa desde tu cotización hasta la recepción.',
    },
  ],
  howToBuySteps: [
    {
      stepNumber: '01',
      title: 'Elige tu lote',
      description: 'Filtra por origen, condición y presupuesto.',
    },
    {
      stepNumber: '02',
      title: 'Envía tu CP',
      description: 'Indica código postal, modalidad y si requieres CFDI.',
    },
    {
      stepNumber: '03',
      title: 'Revisa evidencia y flete',
      description: 'Confirmamos existencias, condición y envío exacto.',
    },
    {
      stepNumber: '04',
      title: 'Recibe con posventa',
      description: 'Seguimiento humano hasta entrega y reposición.',
    },
  ],
  closingBanner: {
    title: '¿Listo para surtir tu negocio con respaldo CFDI?',
    description:
      'Compártenos tu código postal y presupuesto. Te enviamos lotes vigentes y flete exacto.',
    ctaLabel: 'Solicitar cotización',
  },
}

export const FALLBACK_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-hogar',
    name: 'Hogar',
    slug: 'hogar',
    description: 'Electrodomésticos pequeños, batería de cocina, organización y blancos.',
  },
  {
    id: 'cat-tecnologia',
    name: 'Tecnología',
    slug: 'tecnologia',
    description: 'Audio, accesorios inteligentes, periféricos y electrónica de consumo.',
  },
  {
    id: 'cat-belleza',
    name: 'Belleza',
    slug: 'belleza',
    description: 'Cuidado personal, accesorios de belleza y artículos de alta rotación.',
  },
  {
    id: 'cat-mascotas',
    name: 'Mascotas',
    slug: 'mascotas',
    description: 'Accesorios, camas, juguetes y suministros para mascotas.',
  },
  {
    id: 'cat-mixtos',
    name: 'Mixtos',
    slug: 'mixtos',
    description: 'Mercancía variada de alta rotación para tiendas de descuentos y bazares.',
  },
]

export const FALLBACK_LOTS: LotItem[] = [
  {
    id: 'lot-1',
    title: 'Pallet Hogar y Cocina Premium',
    sku: 'HAM-COS-101',
    slug: 'pallet-hogar-y-cocina-premium',
    category: FALLBACK_CATEGORIES[0],
    origin: getFallbackOption('origin', 'costco'),
    modality: getFallbackOption('modality', 'mayoreo'),
    condition: getFallbackOption('condition', 'mixto-ab'),
    availability: getFallbackOption('availability', 'disponible'),
    featured: true,
    pricingMode: 'rango',
    priceMin: 18500,
    priceMax: 24900,
    retailValueEstimate: 62000,
    estimatedPieces: '140 pzas aprox.',
    estimatedPiecesMin: 120,
    estimatedPiecesMax: 150,
    shortDescription:
      'Tarima emplayada con electrodomésticos pequeños, organizadores, sartenes y artículos de cocina de alta demanda en reventa.',
    highlights: [
      { text: 'Origen comercial declarado: liquidación Costco' },
      { text: 'Mezcla de marcas de cocina y hogar para punto de venta' },
      { text: 'Facturación CFDI disponible bajo solicitud' },
      { text: 'Atención posventa humana y cotización de flete por CP' },
    ],
    purchaseConditions:
      'Mercancía de liquidación Grado A/B. Pueden existir cajas con detalle estético externo. Precios de referencia + envío por CP; solicita desglose de IVA y disponibilidad vigente al cotizar.',
    coverImage: {
      url: '/images/pallets/pallet-costco.jpg',
      alt: 'Referencia de pallet de liquidación de hogar y cocina origen Costco en Hamsco Store México',
    },
    gallery: [],
  },
  {
    id: 'lot-2',
    title: 'Lote Mixto Tecnología y Accesorios',
    sku: 'HAM-AMZ-204',
    slug: 'lote-mixto-electronica-y-accesorios',
    category: FALLBACK_CATEGORIES[1],
    origin: getFallbackOption('origin', 'amazon'),
    modality: getFallbackOption('modality', 'mayoreo'),
    condition: getFallbackOption('condition', 'devolucion-revisada'),
    availability: getFallbackOption('availability', 'ultimas-unidades'),
    featured: true,
    pricingMode: 'rango',
    priceMin: 18200,
    priceMax: 23500,
    retailValueEstimate: 58000,
    estimatedPieces: '160 pzas aprox.',
    estimatedPiecesMin: 140,
    estimatedPiecesMax: 180,
    shortDescription:
      'Caja master y pallets de devoluciones revisadas de Amazon: audio, periféricos, iluminación LED y accesorios para hogar inteligente.',
    highlights: [
      { text: 'Alta cantidad de piezas para rotación en comercio o venta en línea' },
      { text: 'Origen comercial declarado: retornos Amazon' },
      { text: 'Cotización de flete por código postal y opción de factura CFDI' },
    ],
    purchaseConditions:
      'Lote de devolución revisada sin manifiesto pieza por pieza. Consulta disponibilidad vigente, flete a tu CP y desglose de IVA al cotizar.',
    coverImage: {
      url: '/images/pallets/pallet-amazon.jpg',
      alt: 'Referencia de pallet de devoluciones revisadas origen Amazon en Hamsco Store México',
    },
    gallery: [],
  },
  {
    id: 'lot-3',
    title: 'Pallet Mascotas y Artículos de Hogar',
    sku: 'HAM-WAL-308',
    slug: 'pallet-mascotas-y-hogar',
    category: FALLBACK_CATEGORIES[3],
    origin: getFallbackOption('origin', 'walmart'),
    modality: getFallbackOption('modality', 'mayoreo'),
    condition: getFallbackOption('condition', 'empaque-danado'),
    availability: getFallbackOption('availability', 'disponible'),
    featured: true,
    pricingMode: 'rango',
    priceMin: 19200,
    priceMax: 26500,
    retailValueEstimate: 68000,
    estimatedPieces: '150 pzas aprox.',
    estimatedPiecesMin: 130,
    estimatedPiecesMax: 165,
    shortDescription:
      'Tarima de suministros para mascotas, camas, accesorios y artículos de hogar con margen competitivo para tiendas de saldos.',
    highlights: [
      { text: 'Artículos de mascotas y hogar con demanda recurrente' },
      { text: 'Mayoría producto nuevo con empaque externo maltratado' },
      { text: 'Facturación CFDI disponible bajo solicitud' },
    ],
    purchaseConditions:
      'Tarima flejada y emplayada. Costo de envío cotizado a tu código postal antes de confirmar pedido.',
    coverImage: {
      url: '/images/pallets/pallet-walmart.jpg',
      alt: 'Referencia de pallet de saldos de mascotas y hogar origen Walmart en Hamsco Store México',
    },
    gallery: [],
  },
  {
    id: 'lot-4',
    title: 'Pallet Mixto Liquidación Retail',
    sku: 'HAM-MIX-042',
    slug: 'pallet-mixto-liquidacion-retail',
    category: FALLBACK_CATEGORIES[4],
    origin: getFallbackOption('origin', 'mixto'),
    modality: getFallbackOption('modality', 'mayoreo'),
    condition: getFallbackOption('condition', 'nuevo-saldo'),
    availability: getFallbackOption('availability', 'disponible'),
    featured: true,
    pricingMode: 'unico',
    price: 14900,
    priceMin: 14900,
    priceMax: null,
    retailValueEstimate: 46000,
    estimatedPieces: '120–180 pzas',
    estimatedPiecesMin: 120,
    estimatedPiecesMax: 180,
    shortDescription:
      'Tarima mixta balanceada con hogar, belleza, mascotas y temporada. Ideal para surtir tienda de saldos o bazar con alta rotación.',
    highlights: [
      { text: 'Inversión equilibrada con diversidad de categorías' },
      { text: 'Flete calculado con tu código postal antes de pagar' },
      { text: 'Respaldo de factura CFDI y seguimiento posventa' },
    ],
    purchaseConditions:
      'Tarima emplayada con variedad de categorías de alta rotación. Precio de referencia + envío por CP.',
    coverImage: {
      url: '/images/pallets/pallet-mixto.jpg',
      alt: 'Referencia de pallet mixto de liquidación en Hamsco Store México',
    },
    gallery: [],
  },
  {
    id: 'lot-5',
    title: 'Abastecimiento Institucional y Empresas',
    sku: 'HAM-INS-500',
    slug: 'abastecimiento-institucional-y-proyectos',
    category: FALLBACK_CATEGORIES[0],
    origin: getFallbackOption('origin', 'costco'),
    modality: getFallbackOption('modality', 'institucional'),
    condition: getFallbackOption('condition', 'nuevo-saldo'),
    availability: getFallbackOption('availability', 'bajo-pedido'),
    featured: true,
    pricingMode: 'rango',
    priceMin: 45000,
    priceMax: 120000,
    retailValueEstimate: 240000,
    estimatedPieces: '180–320 pzas',
    estimatedPiecesMin: 180,
    estimatedPiecesMax: 320,
    shortDescription:
      'Volumen dedicado para empresas, rifas corporativas, equipamiento y cadenas regionales con atención ejecutiva y facturación CFDI.',
    highlights: [
      { text: 'Selección curada según requerimientos y presupuesto' },
      { text: 'Facturación CFDI y entregas programadas' },
      { text: 'Ejecutivo dedicado para logística y posventa' },
    ],
    purchaseConditions:
      'Cotización formal según volumen, categorías requeridas, desglose de IVA y código postal de entrega.',
    coverImage: {
      url: '/images/pallets/pallet-costco.jpg',
      alt: 'Referencia de abastecimiento institucional de pallets en Hamsco Store México',
    },
    gallery: [],
  },
  {
    id: 'lot-6',
    title: 'Caja Emprendedor Belleza y Hogar (Menudeo)',
    sku: 'HAM-MIX-612',
    slug: 'caja-emprendedor-belleza-y-hogar',
    category: FALLBACK_CATEGORIES[2],
    origin: getFallbackOption('origin', 'mixto'),
    modality: getFallbackOption('modality', 'menudeo'),
    condition: getFallbackOption('condition', 'mixto-ab'),
    availability: getFallbackOption('availability', 'disponible'),
    featured: true,
    pricingMode: 'unico',
    price: 5900,
    priceMin: 5900,
    priceMax: null,
    retailValueEstimate: 16500,
    estimatedPieces: '30–45 pzas',
    estimatedPiecesMin: 30,
    estimatedPiecesMax: 45,
    shortDescription:
      'Caja seleccionada de inicio para probar demanda en tu ciudad sin invertir en un pallet completo.',
    highlights: [
      { text: 'Inversión inicial accesible para probar rotación local' },
      { text: 'Condición Grado A/B declarada y asesoría comercial' },
      { text: 'Envío cotizado con tu código postal y factura CFDI opcional' },
    ],
    purchaseConditions:
      'Precio de referencia sujeto a disponibilidad vigente + envío por CP. Consulta detalles al solicitar cotización.',
    coverImage: {
      url: '/images/pallets/pallet-mixto.jpg',
      alt: 'Referencia de caja de inicio de belleza y hogar en Hamsco Store México',
    },
    gallery: [],
  },
]

export const FALLBACK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    authorName: 'Carlos M.',
    city: 'Monterrey, N.L.',
    buyerType: 'Revendedor / Mayorista',
    buyerTypeSlug: 'revendedor',
    rating: 5,
    quote:
      'Llevo varios pedidos de hogar y siempre me dan seguimiento claro desde la cotización hasta la entrega.',
    purchasedLotSummary: 'Pallet Hogar y Cocina Premium',
  },
  {
    id: 'test-2',
    authorName: 'Fernanda R.',
    city: 'Guadalajara, Jal.',
    buyerType: 'Tienda física / Local',
    buyerTypeSlug: 'tienda',
    rating: 5,
    quote:
      'Empezamos con cajas de menudeo para probar en nuestro local y después pasamos a pallet completo.',
    purchasedLotSummary: 'Caja Emprendedor Belleza y Hogar',
  },
  {
    id: 'test-3',
    authorName: 'Ing. Roberto G.',
    city: 'Querétaro, Qro.',
    buyerType: 'Cliente institucional',
    buyerTypeSlug: 'institucional',
    rating: 5,
    quote:
      'Necesitábamos mercancía para incentivos corporativos con factura CFDI y nos atendieron con total formalidad.',
    purchasedLotSummary: 'Abastecimiento Institucional',
  },
]

export const FALLBACK_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿De dónde provienen los pallets y lotes de Hamsco Store México?',
    answer:
      'Trabajamos con saldos, sobreinventarios y liquidaciones provenientes de grandes cadenas retail como Costco, Amazon y Walmart. En cada ficha y cotización indicamos el origen comercial y la condición del lote.',
    topic: getFallbackOption('faq-topic', 'compras'),
  },
  {
    id: 'faq-2',
    question: '¿Cómo confirmo disponibilidad y condición real de un lote antes de comprar?',
    answer:
      'El inventario de liquidación rota constantemente. Al enviar tu solicitud con el lote o categoría de interés, un asesor confirma existencias vigentes, condición declarada (nuevo saldo, empaque dañado, devolución revisada o Grado A/B) y condiciones de entrega antes de cerrar el pedido.',
    topic: getFallbackOption('faq-topic', 'compras'),
  },
  {
    id: 'faq-3',
    question: '¿Cómo se cotiza el flete o envío a mi código postal?',
    answer:
      'Los precios mostrados en el catálogo son de referencia y no incluyen flete. Comparte tu código postal de 5 dígitos en el formulario de cotización para calcular las opciones de envío y tiempos estimados según volumen y destino.',
    topic: getFallbackOption('faq-topic', 'envios'),
  },
  {
    id: 'faq-4',
    question: '¿Cuál es la compra mínima? ¿Atienden mayoreo, menudeo y empresas?',
    answer:
      'Atendemos tres modalidades: cajas de inicio para menudeo y emprendedores, pallets completos de mayoreo para revendedores y tiendas de saldos, y abastecimiento institucional para empresas.',
    topic: getFallbackOption('faq-topic', 'compras'),
  },
  {
    id: 'faq-5',
    question: '¿Emiten factura fiscal (CFDI) y los precios incluyen IVA?',
    answer:
      'Sí emitimos factura fiscal (CFDI). Marca la casilla "Requiero factura fiscal (CFDI)" al solicitar tu cotización para que tu asesor te comparta el desglose exacto de IVA, forma de pago y requisitos de facturación.',
    topic: getFallbackOption('faq-topic', 'pagos'),
  },
  {
    id: 'faq-6',
    question: '¿Cómo funciona la atención posventa en mercancía de liquidación?',
    answer:
      'Detallamos la condición del lote antes de cerrar tu compra para evitar sorpresas y te acompañamos de forma humana durante el seguimiento de envío, recepción y futuras reposiciones.',
    topic: getFallbackOption('faq-topic', 'garantia'),
  },
]

export const FALLBACK_LEGAL_PAGES: Record<string, LegalPageItem> = {
  privacidad: {
    id: 'legal-privacidad',
    title: 'Política de Privacidad',
    slug: 'privacidad',
    summary:
      'Aviso de privacidad sobre el tratamiento de datos de contacto y cotizaciones en Hamsco Store México (hamsco.com.mx).',
    content: {
      root: {
        type: 'root',
        children: [
          {
            type: 'paragraph',
            children: [
              {
                type: 'text',
                text: 'En HAMSCO® (Hamsco Store México) protegemos tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).',
              },
            ],
          },
          {
            type: 'paragraph',
            children: [
              {
                type: 'text',
                text: 'Los datos recabados mediante formularios de cotización (nombre, teléfono/WhatsApp, correo electrónico y código postal) se utilizan exclusivamente para atender solicitudes comerciales, calcular envíos y dar seguimiento posventa.',
              },
            ],
          },
          {
            type: 'paragraph',
            children: [
              {
                type: 'text',
                text: 'Puedes ejercer tus derechos ARCO (Acceso, Rectificación, Cancelación y Oposición) escribiendo a ventas@hamsco.com.mx. Edita este texto desde PayloadCMS en la colección Páginas (tipo: Legal).',
              },
            ],
          },
        ],
      },
    },
  },
  'terminos-y-condiciones': {
    id: 'legal-terminos',
    title: 'Términos y Condiciones de Compra',
    slug: 'terminos-y-condiciones',
    summary:
      'Condiciones transparentes para la compra de pallets, saldos y liquidaciones en Hamsco Store México.',
    content: {
      root: {
        type: 'root',
        children: [
          {
            type: 'paragraph',
            children: [
              {
                type: 'text',
                text: 'Los lotes y pallets ofrecidos por Hamsco Store México corresponden a mercancía de liquidación, sobreinventario o devolución de cadenas comerciales (Costco, Amazon, Walmart), según se especifique en cada ficha.',
              },
            ],
          },
          {
            type: 'paragraph',
            children: [
              {
                type: 'text',
                text: 'La disponibilidad y precios de referencia están sujetos a confirmación por WhatsApp debido a la rotación semanal de inventario. Siempre se muestran fotos o video real de la unidad disponible previo al pago.',
              },
            ],
          },
        ],
      },
    },
  },
}

export const SERVICE_PAGE_SLUGS = [
  'servicios',
  'pallets-mayoreo',
  'venta-menudeo',
  'catalogo-multisectorial',
  'asesoria-emprendedores',
] as const

export const FALLBACK_SERVICE_PAGES: Record<string, CmsPageItem> = {
  servicios: {
    id: 'service-hub',
    title: 'Servicios',
    slug: 'servicios',
    tipo: 'servicios',
    mostrarEnMenu: true,
    mostrarEnPie: true,
    orden: 1,
    summary:
      'Operamos lotes de liquidación, saldos y devoluciones con evidencia previa y atención directa para que elijas cómo surtirte según tu capital.',
    meta: {
      title: 'Servicios de Pallets y Mayoreo | Hamsco Store México',
      description:
        'Compra pallets al mayoreo, artículos por pieza en tienda física, categorías de alta rotación y asesoría para revendedores en México. Cotiza por WhatsApp.',
    },
    secciones: [
      {
        blockType: 'portada',
        etiqueta: 'Soluciones de abastecimiento · Hamsco Store México',
        encabezado: 'Modalidades de compra para tu negocio',
        subtitulo:
          'Operamos lotes de liquidación, saldos y devoluciones con evidencia real previa al pago y atención directa, para que elijas cómo surtirte según tu capital y canal de venta.',
        botonPrimarioTexto: 'Cotizar modalidad por WhatsApp',
        botonPrimarioUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero conocer sus modalidades de compra (mayoreo, menudeo o asesoría) y las opciones activas para mi negocio.',
        botonSecundarioTexto: 'Explorar catálogo activo',
        botonSecundarioUrl: '/catalogo',
      },
      {
        blockType: 'pilares',
        etiqueta: '4 caminos para surtirte',
        encabezado: 'Elige la modalidad que mejor se adapta a tu capital',
        subtitulo:
          'Desde artículos individuales en piso de venta hasta tarimas completas con envío por fletera a todo México.',
        elementos: [
          {
            etiqueta: 'Tarimas completas',
            titulo: 'Pallets al Mayoreo',
            descripcion:
              'Tarimas completas de Costco, Amazon y Walmart con clasificación declarada, evidencia visual previa y cotización de flete a tu C.P. o recolección en almacén.',
            enlaceTexto: 'Ver pallets al mayoreo',
            enlaceUrl: '/servicios/pallets-mayoreo',
          },
          {
            etiqueta: 'Sin mínimos de tarima',
            titulo: 'Venta por Pieza (Menudeo)',
            descripcion:
              'Revisa directamente el estado de cada artículo en nuestro piso de venta físico, compra sin mínimos de volumen y prueba rotación antes de dar el salto a tarima.',
            enlaceTexto: 'Conocer tienda física',
            enlaceUrl: '/servicios/venta-menudeo',
          },
          {
            etiqueta: 'Alta rotación',
            titulo: 'Catálogo Multisectorial',
            descripcion:
              'Explora las líneas de mayor salida —hogar, tecnología, belleza, moda, mascotas y oficina— que rotan semana a semana según embarques y temporada comercial.',
            enlaceTexto: 'Ver líneas y categorías',
            enlaceUrl: '/servicios/catalogo-multisectorial',
          },
          {
            etiqueta: 'Acompañamiento 1 a 1',
            titulo: 'Asesoría para Emprendedores',
            descripcion:
              'Acompañamiento práctico para elegir tu primer lote, calcular inversión real con flete y margen de merma, y alinear tu compra con tu canal de salida.',
            enlaceTexto: 'Conocer asesoría',
            enlaceUrl: '/servicios/asesoria-emprendedores',
          },
        ],
      },
      {
        blockType: 'contenido',
        encabezado: 'Nota operativa',
        estilo: 'aviso',
        cuerpo: {
          root: {
            type: 'root',
            format: '',
            indent: 0,
            version: 1,
            direction: 'ltr',
            children: [
              {
                type: 'paragraph',
                format: '',
                indent: 0,
                version: 1,
                direction: 'ltr',
                children: [
                  {
                    type: 'text',
                    text: 'Disponibilidad sujeta a confirmación al momento del apartado debido a la rotación semanal de embarques. Las condiciones de compra en mercancía de liquidación, saldos y devoluciones aplican conforme a nuestros ',
                    format: 0,
                    mode: 'normal',
                    style: '',
                    detail: 0,
                    version: 1,
                  },
                  {
                    type: 'link',
                    fields: {
                      linkType: 'custom',
                      url: '/terminos-y-condiciones',
                      newTab: false,
                    },
                    format: '',
                    indent: 0,
                    version: 2,
                    direction: 'ltr',
                    children: [
                      {
                        type: 'text',
                        text: 'Términos y Condiciones',
                        format: 0,
                        mode: 'normal',
                        style: '',
                        detail: 0,
                        version: 1,
                      },
                    ],
                  },
                  {
                    type: 'text',
                    text: '.',
                    format: 0,
                    mode: 'normal',
                    style: '',
                    detail: 0,
                    version: 1,
                  },
                ],
              },
            ],
          },
        },
      },
      {
        blockType: 'llamadoAccion',
        encabezado: '¿Buscas orientación para elegir tu primera compra?',
        descripcion:
          'Compártenos tu ciudad, presupuesto estimado y si vendes en local, tianguis o en línea. Te recomendamos la modalidad ideal y te mostramos lotes reales disponibles hoy.',
        botonTexto: 'Cotizar por WhatsApp',
        botonUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero orientación para elegir entre pallet al mayoreo, compra por pieza o asesoría según mi presupuesto.',
        botonSecundarioTexto: 'Ir al cotizador en línea',
        botonSecundarioUrl: '/cotizar',
        tema: 'marino',
      },
    ],
  },

  'pallets-mayoreo': {
    id: 'service-pallets-mayoreo',
    title: 'Pallets al Mayoreo',
    slug: 'pallets-mayoreo',
    tipo: 'servicios',
    mostrarEnMenu: false,
    mostrarEnPie: true,
    orden: 2,
    summary:
      'Tarimas completas de liquidación, saldos y devoluciones de Costco, Amazon y Walmart con evidencia real previa y envío por fletera en México.',
    meta: {
      title: 'Pallets de Liquidación al Mayoreo | Hamsco Store México',
      description:
        'Tarimas de saldos, devoluciones y mercancía general de Costco, Amazon y Walmart en México. Fotos reales del lote y envío por fletera.',
    },
    secciones: [
      {
        blockType: 'portada',
        etiqueta: 'Mayoreo · Tarimas completas',
        encabezado: 'Venta de pallets de liquidación al mayoreo en México',
        subtitulo:
          'Tarimas completas pensadas para revendedores, locales físicos, grupos de venta y mercados que buscan volumen unitario muy por debajo del precio de cadena y total transparencia antes de apartar.',
        botonPrimarioTexto: 'Cotizar pallet por WhatsApp',
        botonPrimarioUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero cotizar un pallet al mayoreo. Categoría de interés: ___. Presupuesto aproximado: ___. Código postal: ___.',
        botonSecundarioTexto: 'Ver pallets activos',
        botonSecundarioUrl: '/catalogo?modalidad=mayoreo',
      },
      {
        blockType: 'pasos',
        etiqueta: 'Transparencia antes de pagar',
        encabezado: 'Qué se revisa antes de apartar tu tarima',
        subtitulo:
          'Cada lote se valida contigo por WhatsApp para que tomes tu decisión con información clara y sin compras a ciegas.',
        elementos: [
          {
            numero: '01',
            titulo: 'Clasificación declarada del lote',
            descripcion:
              'Indicamos de forma directa si corresponde a tarima cerrada, saldo de sobreinventario, devolución revisada o mercancía mixta para que proyectes tu margen real.',
          },
          {
            numero: '02',
            titulo: 'Fotos y videos reales del emplaye',
            descripcion:
              'Te enviamos evidencia visual actual de la tarima exacta —emplaye, caras visibles y volumen aproximado— antes de confirmar tu apartado o transferencia.',
          },
          {
            numero: '03',
            titulo: 'Costo estimado de flete o recolección',
            descripcion:
              'Cotizamos envío consolidado por fletera según tu código postal y volumen, o agendamos recolección directa en almacén para que controles tu costo puesto en destino.',
          },
        ],
      },
      {
        blockType: 'pilares',
        etiqueta: 'Cadenas proveedoras',
        encabezado: 'Origen habitual por cadena',
        subtitulo:
          'Cada cadena aporta un perfil distinto de marcas, ticket promedio y cantidad de piezas por tarima.',
        elementos: [
          {
            etiqueta: 'Origen Costco',
            titulo: 'Costco',
            descripcion:
              'Electromenores, blancos, organización del hogar, cocina y artículos de temporada de marcas reconocidas con ticket sólido de reventa.',
            enlaceTexto: 'Explorar lotes Costco',
            enlaceUrl: '/catalogo?origen=costco',
          },
          {
            etiqueta: 'Origen Amazon',
            titulo: 'Amazon',
            descripcion:
              'Lotes variados con gran diversidad de piezas en electrónica, accesorios, hogar inteligente y cuidado personal, ideales para alta rotación.',
            enlaceTexto: 'Explorar lotes Amazon',
            enlaceUrl: '/catalogo?origen=amazon',
          },
          {
            etiqueta: 'Origen Walmart',
            titulo: 'Walmart',
            descripcion:
              'Consumo diario, juguetes, mascotas, papelería y mercancía general con excelente desplazamiento en locales físicos, bazares y mercados.',
            enlaceTexto: 'Explorar lotes Walmart',
            enlaceUrl: '/catalogo?origen=walmart',
          },
        ],
      },
      {
        blockType: 'preguntasFrecuentes',
        etiqueta: 'Dudas clave de mayoreo',
        encabezado: 'Preguntas frecuentes sobre pallets al mayoreo',
        elementosPersonalizados: [
          {
            pregunta: '¿Cómo se cotiza el envío foráneo?',
            respuesta:
              'Cotizamos con tu código postal, el volumen y peso aproximado de la tarima, y la fletera o transporte consolidado disponible para tu ruta. Conoces el costo estimado del flete antes de confirmar tu pago.',
          },
          {
            pregunta: '¿Puedo pedir manifiesto exacto pieza por pieza?',
            respuesta:
              'Depende del origen y tipo de embarque. Cuando el lote no cuenta con manifiesto pieza por pieza, entregamos clasificación transparente por categoría, condición declarada y fotos y videos reales de la tarima física.',
          },
        ],
      },
      {
        blockType: 'llamadoAccion',
        encabezado: 'Cotiza tu pallet con fotos reales y flete a tu C.P.',
        descripcion:
          'Envíanos por WhatsApp tu categoría de interés, presupuesto aproximado y código postal. Te compartimos las tarimas disponibles hoy con evidencia real.',
        botonTexto: 'Cotizar pallet por WhatsApp',
        botonUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero cotizar un pallet al mayoreo. Categoría: ___. Presupuesto aproximado: ___. Código postal: ___.',
        botonSecundarioTexto: 'Explorar catálogo de mayoreo',
        botonSecundarioUrl: '/catalogo?modalidad=mayoreo',
        tema: 'marino',
      },
    ],
  },

  'venta-menudeo': {
    id: 'service-venta-menudeo',
    title: 'Venta por Pieza (Menudeo)',
    slug: 'venta-menudeo',
    tipo: 'servicios',
    mostrarEnMenu: false,
    mostrarEnPie: true,
    orden: 3,
    summary:
      'Compra artículos individuales de liquidación en tienda física, revisa su estado antes de pagar y valida demanda antes de escalar a tarima.',
    meta: {
      title: 'Venta por Pieza y Menudeo | Hamsco Store México',
      description:
        'Compra artículos individuales de liquidación en tienda física, revisa su estado antes de pagar y prueba rotación antes de dar el salto a tarima.',
    },
    secciones: [
      {
        blockType: 'portada',
        etiqueta: 'Menudeo · Piso de venta físico',
        encabezado: 'Compra por pieza en tienda física',
        subtitulo:
          'Ideal para consumo propio, surtido ágil o validación real de mercado: seleccionas cada artículo en persona antes de comprometer capital en un pallet completo.',
        botonPrimarioTexto: 'Ver ubicación y horarios',
        botonPrimarioUrl: '/contacto',
        botonSecundarioTexto: 'Consultar novedades por WhatsApp',
        botonSecundarioUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero confirmar horarios de tienda física y qué líneas llegaron esta semana para compra por pieza.',
      },
      {
        blockType: 'pilares',
        etiqueta: 'Piso de venta abierto',
        encabezado: 'Ventajas del piso de venta',
        subtitulo:
          'Compra con total confianza: ves el producto en tus manos, eliges solo lo que necesitas y pruebas el mercado a tu ritmo.',
        elementos: [
          {
            etiqueta: 'Revisión directa',
            titulo: 'Inspección física previa al pago',
            descripcion:
              'Verificas directamente empaque, accesorios y estado real de cada mercancía exhibida antes de pasar a caja, sin sorpresas al abrir en casa.',
          },
          {
            etiqueta: 'Sin mínimos de volumen',
            titulo: 'Rotación continua de saldos',
            descripcion:
              'Renovamos inventario constantemente en piso para que compres desde una pieza hasta un surtido ligero sin obligarte a adquirir tarima completa.',
          },
          {
            etiqueta: 'Escalado inteligente',
            titulo: 'Transición natural hacia mayoreo',
            descripcion:
              'Detecta con inversión controlada qué categorías se mueven más rápido en tu zona y da el salto a lotes cerrados cuando tengas demanda comprobada.',
            enlaceTexto: 'Conocer Pallets al Mayoreo',
            enlaceUrl: '/servicios/pallets-mayoreo',
          },
        ],
      },
      {
        blockType: 'pasos',
        etiqueta: 'Prepara tu visita',
        encabezado: 'Qué llevar y considerar antes de visitarnos',
        subtitulo:
          'Tres puntos prácticos para aprovechar mejor tu recorrido en tienda física y agilizar tu compra en caja.',
        elementos: [
          {
            numero: '01',
            titulo: 'Horarios vigentes de atención',
            descripcion:
              'Confirma nuestros horarios actualizados antes de trasladarte; en días de llegada de nuevos embarques la rotación en piso suele ser más dinámica.',
          },
          {
            numero: '02',
            titulo: 'Formas de pago autorizadas',
            descripcion:
              'Verifica previamente los métodos de pago activos en piso (efectivo, transferencia o terminal bancaria) y si requieres comprobante fiscal.',
          },
          {
            numero: '03',
            titulo: 'Política de revisión en caja',
            descripcion:
              'Toda pieza de liquidación o saldo se valida contigo directamente en mostrador antes de cobrar; una vez revisada aplican las condiciones de venta de liquidación.',
          },
        ],
      },
      {
        blockType: 'llamadoAccion',
        encabezado: 'Planea tu visita a nuestro piso de venta',
        descripcion:
          'Consulta la ubicación exacta, horarios vigentes y canales directos de atención para resolver cualquier duda antes de venir.',
        botonTexto: 'Ver ubicación y horarios',
        botonUrl: '/contacto',
        botonSecundarioTexto: 'Preguntar por WhatsApp',
        botonSecundarioUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, me gustaría confirmar ubicación y horarios de tienda física para compra por pieza.',
        tema: 'claro',
      },
    ],
  },

  'catalogo-multisectorial': {
    id: 'service-catalogo-multisectorial',
    title: 'Catálogo Multisectorial',
    slug: 'catalogo-multisectorial',
    tipo: 'servicios',
    mostrarEnMenu: false,
    mostrarEnPie: true,
    orden: 4,
    summary:
      'Hogar, cocina, tecnología, belleza, moda, mascotas y oficina en lotes de liquidación y piso de venta con rotación semanal por temporada.',
    meta: {
      title: 'Categorías de Alta Rotación al Mayoreo | Hamsco Store',
      description:
        'Hogar, cocina, tecnología, belleza, moda, mascotas y oficina en lotes de liquidación y piso de venta. Consulta rotación por temporada.',
    },
    secciones: [
      {
        blockType: 'portada',
        etiqueta: 'Mix comercial · Rotación semanal',
        encabezado: 'Categorías disponibles en lotes y tienda',
        subtitulo:
          'La mezcla cambia conforme entran nuevos embarques y campañas comerciales; estos son los rubros clave que sostienen la mayor parte de la demanda en mayoreo y menudeo.',
        botonPrimarioTexto: 'Preguntar disponibilidad de esta semana',
        botonPrimarioUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero preguntar la disponibilidad de esta semana en categorías de alta rotación (hogar, tecnología, belleza, moda o mascotas).',
        botonSecundarioTexto: 'Explorar lotes activos',
        botonSecundarioUrl: '/catalogo',
      },
      {
        blockType: 'pilares',
        etiqueta: 'Líneas de producto',
        encabezado: 'Rubros de mayor salida en pallets y piso de venta',
        subtitulo:
          'Combina líneas de desplazamiento estable con surtidos de temporada para mantener flujo constante durante todo el año.',
        elementos: [
          {
            etiqueta: 'Demanda constante',
            titulo: 'Hogar y cocina',
            descripcion:
              'Utensilios, baterías de cocina, organización, cafetería, pequeños electrodomésticos y textiles con alta recompra en tiendas físicas y en línea.',
            enlaceTexto: 'Ver lotes de hogar',
            enlaceUrl: '/catalogo?categoria=hogar',
          },
          {
            etiqueta: 'Alto atractivo',
            titulo: 'Tecnología y accesorios',
            descripcion:
              'Audio, cargadores, cables, periféricos, iluminación y gadgets de uso diario muy buscados en Marketplace, redes sociales y venta directa.',
            enlaceTexto: 'Ver lotes de tecnología',
            enlaceUrl: '/catalogo?categoria=tecnologia',
          },
          {
            etiqueta: 'Rotación ágil',
            titulo: 'Belleza y cuidado personal',
            descripcion:
              'Herramientas de estilizado, higiene, organización cosmética y artículos para rutinas diarias con excelente relación volumen-margen.',
            enlaceTexto: 'Ver lotes de belleza',
            enlaceUrl: '/catalogo?categoria=belleza',
          },
          {
            etiqueta: 'Picos estacionales',
            titulo: 'Moda y temporada',
            descripcion:
              'Prendas, calzado y mercancía alineada a campañas clave como regreso a clases, verano, buen fin y temporada decembrina.',
            enlaceTexto: 'Ver lotes mixtos',
            enlaceUrl: '/catalogo?categoria=mixtos',
          },
          {
            etiqueta: 'Nichos fieles',
            titulo: 'Mascotas y oficina',
            descripcion:
              'Accesorios y juguetes para mascotas, mochilas, organización de escritorio y papelería con salida constante en bazares y comercios locales.',
            enlaceTexto: 'Ver lotes de mascotas',
            enlaceUrl: '/catalogo?categoria=mascotas',
          },
        ],
      },
      {
        blockType: 'pilares',
        etiqueta: 'Elige tu siguiente paso',
        encabezado: '¿Prefieres tarima cerrada o combinar categorías?',
        subtitulo:
          'Conecta el catálogo multisectorial con la modalidad de compra que mejor respalde tu estrategia comercial.',
        elementos: [
          {
            etiqueta: 'Volumen directo',
            titulo: 'Pallets cerrados al mayoreo',
            descripcion:
              'Si buscas tarima completa de Costco, Amazon o Walmart con fotos reales previas y cotización de flete a tu código postal, revisa nuestra modalidad de mayoreo.',
            enlaceTexto: 'Ir a Pallets al Mayoreo',
            enlaceUrl: '/servicios/pallets-mayoreo',
          },
          {
            etiqueta: 'Mezcla estratégica',
            titulo: 'Asesoría para mezclar categorías',
            descripcion:
              'Si estás definiendo tu primer surtido y quieres balancear rubros según presupuesto, temporada y canal de venta, te acompañamos paso a paso.',
            enlaceTexto: 'Ir a Asesoría para Emprendedores',
            enlaceUrl: '/servicios/asesoria-emprendedores',
          },
        ],
      },
      {
        blockType: 'llamadoAccion',
        encabezado: 'Consulta qué categorías llegaron esta semana',
        descripcion:
          'El surtido cambia con cada embarque. Escríbenos por WhatsApp y recibe el panorama actualizado de líneas disponibles en tarima y piso de venta.',
        botonTexto: 'Preguntar disponibilidad de esta semana',
        botonUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero preguntar la disponibilidad de esta semana por categoría en pallets y tienda física.',
        botonSecundarioTexto: 'Ver catálogo completo',
        botonSecundarioUrl: '/catalogo',
        tema: 'marino',
      },
    ],
  },

  'asesoria-emprendedores': {
    id: 'service-asesoria-emprendedores',
    title: 'Asesoría para Emprendedores',
    slug: 'asesoria-emprendedores',
    tipo: 'servicios',
    mostrarEnMenu: false,
    mostrarEnPie: true,
    orden: 5,
    summary:
      'Acompañamiento práctico para revendedores: elige tu primer lote según presupuesto, canal de venta, flete y protocolo de recepción en México.',
    meta: {
      title: 'Asesoría para Revendedores de Pallets | Hamsco Store',
      description:
        'Acompañamiento para elegir tu primer lote de liquidación según presupuesto, canal de venta y flete en México.',
    },
    secciones: [
      {
        blockType: 'portada',
        etiqueta: 'Acompañamiento comercial · Revendedores',
        encabezado: 'Asesoría para elegir tu primer lote y escalar',
        subtitulo:
          'Te ayudamos a calcular el desembolso real —lote, flete y margen de merma— para evitar compras desalineadas con tu canal de salida y construir una reventa sostenible.',
        botonPrimarioTexto: 'Agendar asesoría por WhatsApp',
        botonPrimarioUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero agendar una asesoría para elegir mi primer lote. Canal de venta: ___. Presupuesto aproximado: ___. Código postal: ___.',
        botonSecundarioTexto: 'Ver todas las modalidades',
        botonSecundarioUrl: '/servicios',
      },
      {
        blockType: 'pasos',
        etiqueta: 'Qué revisamos contigo',
        encabezado: 'Puntos de revisión en tu consulta',
        subtitulo:
          'Aterrizamos decisiones clave con números claros antes de que comprometas tu capital en un primer embarque.',
        elementos: [
          {
            numero: '01',
            titulo: 'Tu canal de venta principal',
            descripcion:
              'Evaluamos si vendes en tienda local, tianguis, Facebook Marketplace, grupos de WhatsApp o e-commerce para elegir categorías con el tamaño, ticket y demanda ideales para ese canal.',
          },
          {
            numero: '02',
            titulo: 'Presupuesto total y recuperación de efectivo',
            descripcion:
              'Contrastamos tu inversión total (mercancía + flete a tu C.P. + reserva natural de merma) frente a tus tiempos objetivo de recuperación para cuidar tu flujo de caja.',
          },
          {
            numero: '03',
            titulo: 'Protocolo de recepción y control de entrega',
            descripcion:
              'Te guiamos en buenas prácticas al recibir tu pedido: grabación continua al abrir el emplaye, separación rápida por estado de cada pieza y reporte inmediato a la fletera ante cualquier daño de transporte.',
          },
        ],
      },
      {
        blockType: 'pilares',
        etiqueta: 'Rutas para avanzar',
        encabezado: 'Opciones complementarias para dar el siguiente paso',
        elementos: [
          {
            etiqueta: 'Validación rápida',
            titulo: 'Empezar probando por pieza',
            descripcion:
              'Si prefieres validar demanda local con inversión menor antes de subir a tarima, selecciona artículos directamente en piso de venta.',
            enlaceTexto: 'Ver Venta por Pieza',
            enlaceUrl: '/servicios/venta-menudeo',
          },
          {
            etiqueta: 'Rotación por rubro',
            titulo: 'Definir tu mezcla de categorías',
            descripcion:
              'Revisa las cinco líneas con mayor desplazamiento para balancear consumo diario con campañas de temporada.',
            enlaceTexto: 'Ver Catálogo Multisectorial',
            enlaceUrl: '/servicios/catalogo-multisectorial',
          },
          {
            etiqueta: 'Volumen mayoreo',
            titulo: 'Cotizar tu primer pallet completo',
            descripcion:
              'Conoce el proceso de evidencia visual previa, orígenes disponibles y cotización de flete a tu código postal.',
            enlaceTexto: 'Ver Pallets al Mayoreo',
            enlaceUrl: '/servicios/pallets-mayoreo',
          },
        ],
      },
      {
        blockType: 'llamadoAccion',
        encabezado: 'Agenda tu asesoría y haz tu primera compra con criterio',
        descripcion:
          'Compártenos tu ciudad, canal de venta y rango de inversión por WhatsApp. Te orientamos sin rodeos para elegir el lote correcto y escalar a tu ritmo.',
        botonTexto: 'Agendar asesoría por WhatsApp',
        botonUrl: 'whatsapp',
        mensajeWhatsapp:
          'Hola Hamsco, quiero agendar una asesoría para revendedores. Mi canal de venta es ___, mi presupuesto estimado es ___ y mi C.P. es ___.',
        botonSecundarioTexto: 'Enviar solicitud en cotizador',
        botonSecundarioUrl: '/cotizar',
        tema: 'marino',
      },
    ],
  },
}
