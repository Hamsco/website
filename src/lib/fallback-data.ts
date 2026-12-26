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

export type PageBlockItem =
  | {
      blockType: 'contenido'
      cuerpo: unknown
    }
  | {
      blockType: 'metricas'
      elementos: { valor: string; etiqueta: string }[]
    }
  | {
      blockType: 'pilares'
      encabezado?: string | null
      elementos: { titulo: string; descripcion: string }[]
    }
  | {
      blockType: 'pasos'
      encabezado?: string | null
      elementos: { numero?: string | null; titulo: string; descripcion: string }[]
    }
  | {
      blockType: 'llamadoAccion'
      encabezado: string
      descripcion?: string | null
      botonTexto?: string | null
      botonUrl?: string | null
      tema?: 'claro' | 'marino'
    }
  | {
      blockType: 'formulario'
      encabezado?: string | null
      introduccion?: string | null
      formulario: unknown
    }

export interface CmsPageItem {
  id: string | number
  title: string
  slug: string
  tipo: 'general' | 'legal'
  summary?: string | null
  portada?: {
    etiqueta?: string | null
    encabezado?: string | null
    subtitulo?: string | null
    botonPrimarioTexto?: string | null
    botonPrimarioUrl?: string | null
    botonSecundarioTexto?: string | null
    botonSecundarioUrl?: string | null
    imagen?: MediaItem | null
  } | null
  bloques: PageBlockItem[]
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
  makeOption('social-platform', 'facebook', 'Facebook', 1, 'neutral'),
  makeOption('social-platform', 'instagram', 'Instagram', 2, 'neutral'),
  makeOption('social-platform', 'tiktok', 'TikTok', 3, 'neutral'),
  makeOption('social-platform', 'youtube', 'YouTube', 4, 'neutral'),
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
  tagline: 'Pallets, saldos y liquidaciones con origen transparente en todo México',
  announcementBar:
    'Nuevos pallets Costco, Amazon y Walmart cada semana · Fotos reales y envíos a todo México',
  logoLightUrl: null,
  logoNegativeUrl: null,
  whatsappNumber: '5215500000000',
  whatsappDefaultMessage:
    'Hola Hamsco, quiero recibir el inventario actualizado de pallets y lotes disponibles.',
  phoneDisplay: '+52 (55) 0000 0000',
  email: 'ventas@hamsco.mx',
  warehouseAddress: 'Almacén y piso de venta México · Visitas con cita previa',
  businessHours: 'Lunes a viernes 9:00 – 18:30 h · Sábados 9:00 – 14:00 h',
  socialLinks: [
    { platform: 'Facebook', platformSlug: 'facebook', url: 'https://facebook.com' },
    { platform: 'Instagram', platformSlug: 'instagram', url: 'https://instagram.com' },
    { platform: 'TikTok', platformSlug: 'tiktok', url: 'https://tiktok.com' },
  ],
}

export const FALLBACK_HOME_PAGE: HomePageData = {
  hero: {
    badge: 'Liquidaciones directas Costco · Amazon · Walmart',
    title: 'Pallets, saldos y liquidaciones listas para impulsar tu negocio',
    subtitle:
      'Transparencia operativa desde el primer mensaje: origen verificado, fotos y video real de cada tarima emplayada, precios claros para mayoreo, menudeo e institucional y cotización inmediata por WhatsApp.',
    primaryCtaLabel: 'Cotizar lote por WhatsApp',
    secondaryCtaLabel: 'Explorar catálogo de pallets',
    heroImage: null,
  },
  metrics: [
    { value: '3 orígenes', label: 'Costco, Amazon y Walmart verificados' },
    { value: '100%', label: 'Fotos y video real antes de pagar' },
    { value: '32 estados', label: 'Envíos consolidados y recolección' },
    { value: '24 h', label: 'Despacho ágil en inventario disponible' },
  ],
  pillars: [
    {
      title: 'Calidad verificada',
      description:
        'Clasificamos cada lote con claridad (nuevo sobreinventario, empaque dañado o grado A/B) para que sepas exactamente qué compras.',
    },
    {
      title: 'Buen precio real',
      description:
        'Márgenes pensados para revendedores, tiendas físicas y compras por volumen sin intermediarios innecesarios.',
    },
    {
      title: 'Entrega puntual',
      description:
        'Tarimas emplayadas y protegidas listas para paquetería nacional o recolección directa en nuestro almacén.',
    },
    {
      title: 'Atención posventa',
      description:
        'Acompañamiento humano por WhatsApp antes, durante y después de tu entrega para construir compras recurrentes.',
    },
  ],
  howToBuySteps: [
    {
      stepNumber: '01',
      title: 'Elige categoría o presupuesto',
      description:
        'Explora nuestros lotes activos por origen (Costco, Amazon, Walmart) o indícanos tu presupuesto inicial.',
    },
    {
      stepNumber: '02',
      title: 'Recibe fotos y video real',
      description:
        'Por WhatsApp te compartimos evidencia actual de la tarima disponible, piezas estimadas y condiciones claras.',
    },
    {
      stepNumber: '03',
      title: 'Cotiza envío con tu CP',
      description:
        'Calculamos flete a tu código postal o agendamos recolección en almacén sin costos ocultos.',
    },
    {
      stepNumber: '04',
      title: 'Confirma y recibe a tiempo',
      description:
        'Emplayamos tu pedido, compartimos guía de rastreo y damos seguimiento posventa hasta que lo recibes.',
    },
  ],
  closingBanner: {
    title: '¿Buscas pallets por presupuesto o abastecimiento institucional?',
    description:
      'Compártenos tu código postal, categoría de interés y rango de inversión. Te enviamos lotes disponibles con fotos reales hoy mismo.',
    ctaLabel: 'Cotizar ahora por WhatsApp',
  },
}

export const FALLBACK_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-hogar',
    name: 'Hogar y Cocina',
    slug: 'hogar-y-cocina',
    description: 'Electrodomésticos pequeños, batería de cocina, organización y blancos.',
  },
  {
    id: 'cat-electronica',
    name: 'Electrónica y Gadgets',
    slug: 'electronica-y-gadgets',
    description: 'Audio, accesorios inteligentes, periféricos y electrónica de consumo.',
  },
  {
    id: 'cat-herramientas',
    name: 'Herramientas y Ferretería',
    slug: 'herramientas-y-ferreteria',
    description: 'Herramienta eléctrica, manual, iluminación y equipo de taller.',
  },
  {
    id: 'cat-temporada',
    name: 'Temporada y General',
    slug: 'temporada-y-general',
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
    estimatedPieces: '45 – 70 piezas aprox.',
    estimatedPiecesMin: 45,
    estimatedPiecesMax: 70,
    shortDescription:
      'Tarima emplayada con electrodomésticos pequeños, organizadores, sartenes y artículos de cocina de alta demanda en reventa.',
    highlights: [
      { text: 'Origen verificado de liquidación Costco' },
      { text: 'Mezcla de marcas reconocidas de cocina y hogar' },
      { text: 'Ideal para tiendas de saldos, bazares y venta en línea' },
      { text: 'Video 360° de la tarima exacta antes de confirmar' },
    ],
    purchaseConditions:
      'Mercancía de liquidación Grado A/B. Pueden existir cajas con detalle estético externo. Se envía evidencia real por WhatsApp previo al pago.',
    coverImage: null,
    gallery: [],
  },
  {
    id: 'lot-2',
    title: 'Lote Mixto Electrónica y Accesorios',
    sku: 'HAM-AMZ-204',
    slug: 'lote-mixto-electronica-y-accesorios',
    category: FALLBACK_CATEGORIES[1],
    origin: getFallbackOption('origin', 'amazon'),
    modality: getFallbackOption('modality', 'mayoreo'),
    condition: getFallbackOption('condition', 'devolucion-revisada'),
    availability: getFallbackOption('availability', 'ultimas-unidades'),
    featured: true,
    pricingMode: 'rango',
    priceMin: 14900,
    priceMax: 21000,
    retailValueEstimate: 54000,
    estimatedPieces: '80 – 130 piezas aprox.',
    estimatedPiecesMin: 80,
    estimatedPiecesMax: 130,
    shortDescription:
      'Caja master y pallets de devoluciones revisadas de Amazon: audio, periféricos, iluminación LED y accesorios para hogar inteligente.',
    highlights: [
      { text: 'Alta cantidad de piezas para rápida recuperación de inversión' },
      { text: 'Origen directo de centros de retorno Amazon' },
      { text: 'Despacho en 24 h a todo México con guía rastreable' },
    ],
    purchaseConditions:
      'Lote de devolución revisada sin manifiesto pieza por pieza. Transparencia total con fotos reales antes de apartar.',
    coverImage: null,
    gallery: [],
  },
  {
    id: 'lot-3',
    title: 'Pallet Herramientas y Mejoras del Hogar',
    sku: 'HAM-WAL-308',
    slug: 'pallet-herramientas-y-mejoras-del-hogar',
    category: FALLBACK_CATEGORIES[2],
    origin: getFallbackOption('origin', 'walmart'),
    modality: getFallbackOption('modality', 'mayoreo'),
    condition: getFallbackOption('condition', 'empaque-danado'),
    availability: getFallbackOption('availability', 'disponible'),
    featured: true,
    pricingMode: 'rango',
    priceMin: 22000,
    priceMax: 29500,
    retailValueEstimate: 78000,
    estimatedPieces: '40 – 65 piezas aprox.',
    estimatedPiecesMin: 40,
    estimatedPiecesMax: 65,
    shortDescription:
      'Lote robusto de ferretería, sets de herramienta manual/eléctrica, iluminación de trabajo y accesorios automotrices.',
    highlights: [
      { text: 'Mercancía de ticket alto y excelente margen en punto de venta' },
      { text: 'Mayoría producto nuevo con empaque maltratado de almacén' },
      { text: 'Facturación disponible bajo solicitud' },
    ],
    purchaseConditions:
      'Disponible para recolección en almacén o envío consolidado en tarima flejada y emplayada.',
    coverImage: null,
    gallery: [],
  },
  {
    id: 'lot-4',
    title: 'Caja Emprendedor Mixta (Menudeo / Inicio)',
    sku: 'HAM-MIX-042',
    slug: 'caja-emprendedor-mixta-inicio',
    category: FALLBACK_CATEGORIES[3],
    origin: getFallbackOption('origin', 'mixto'),
    modality: getFallbackOption('modality', 'menudeo'),
    condition: getFallbackOption('condition', 'nuevo-saldo'),
    availability: getFallbackOption('availability', 'disponible'),
    featured: true,
    pricingMode: 'unico',
    price: 5900,
    priceMin: 5900,
    priceMax: null,
    retailValueEstimate: 16500,
    estimatedPieces: '25 – 40 piezas aprox.',
    estimatedPiecesMin: 25,
    estimatedPiecesMax: 40,
    shortDescription:
      'Ideal para iniciar en la reventa de saldos sin comprar una tarima completa. Selección variada de hogar, gadgets y temporada.',
    highlights: [
      { text: 'Inversión accesible para probar demanda en tu ciudad' },
      { text: 'Envío estándar por paquetería a domicilio' },
      { text: 'Asesoría por WhatsApp para elegir tu primer lote' },
    ],
    purchaseConditions:
      'Caja sellada con variedad de categorías de alta rotación. Fotos previas al despacho.',
    coverImage: null,
    gallery: [],
  },
  {
    id: 'lot-5',
    title: 'Abastecimiento Institucional y Proyectos',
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
    estimatedPieces: '120 – 300 piezas aprox.',
    estimatedPiecesMin: 120,
    estimatedPiecesMax: 300,
    shortDescription:
      'Volumen dedicado para empresas, rifas corporativas, equipamiento y cadenas regionales con atención ejecutiva y facturación.',
    highlights: [
      { text: 'Selección curada según requerimientos y presupuesto' },
      { text: 'Facturación CFDI y entregas programadas' },
      { text: 'Ejecutivo dedicado para logística y posventa' },
    ],
    purchaseConditions:
      'Cotización formal según volumen, categorías requeridas y código postal de entrega.',
    coverImage: null,
    gallery: [],
  },
  {
    id: 'lot-6',
    title: 'Pallet Mercancía General y Temporada',
    sku: 'HAM-WAL-612',
    slug: 'pallet-mercancia-general-y-temporada',
    category: FALLBACK_CATEGORIES[3],
    origin: getFallbackOption('origin', 'walmart'),
    modality: getFallbackOption('modality', 'mayoreo'),
    condition: getFallbackOption('condition', 'mixto-ab'),
    availability: getFallbackOption('availability', 'disponible'),
    featured: false,
    pricingMode: 'unico',
    price: 17500,
    priceMin: 17500,
    priceMax: null,
    retailValueEstimate: 49000,
    estimatedPieces: '90 – 140 piezas aprox.',
    estimatedPiecesMin: 90,
    estimatedPiecesMax: 140,
    shortDescription:
      'Gran volumen de artículos de uso diario, juguetes, hogar y temporada para tiendas de saldos con alto flujo.',
    highlights: [
      { text: 'Costo promedio por pieza muy competitivo' },
      { text: 'Origen Walmart con rotación semanal en almacén' },
      { text: 'Fotos reales de la tarima lista para salir' },
    ],
    purchaseConditions:
      'Precio sujeto a disponibilidad de tarima del día. Solicita video actual por WhatsApp.',
    coverImage: null,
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
      'Lo que más valoro de Hamsco es que te mandan video real del pallet antes de depositar. Llevo 4 tarimas de hogar Costco y todas llegaron puntuales y bien emplayadas.',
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
      'Empezamos con dos cajas emprendedoras para probar en nuestro local y en dos semanas ya pedimos pallet completo. La atención posventa por WhatsApp responde rapidísimo.',
    purchasedLotSummary: 'Caja Emprendedor Mixta',
  },
  {
    id: 'test-3',
    authorName: 'Ing. Roberto G.',
    city: 'Querétaro, Qro.',
    buyerType: 'Cliente institucional',
    buyerTypeSlug: 'institucional',
    rating: 5,
    quote:
      'Necesitábamos equipo de hogar y electrónica para incentivos de fin de año con factura y entrega puntual. Cumplieron en tiempo y dentro del presupuesto.',
    purchasedLotSummary: 'Abastecimiento Institucional',
  },
]

export const FALLBACK_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿De dónde provienen los pallets y lotes de Hamsco Store México?',
    answer:
      'Trabajamos con saldos, sobreinventarios y liquidaciones provenientes de grandes cadenas retail como Costco, Amazon y Walmart. En cada ficha y cotización indicamos con claridad el origen y la condición del lote.',
    topic: getFallbackOption('faq-topic', 'compras'),
  },
  {
    id: 'faq-2',
    question: '¿Puedo ver fotos o video real del pallet antes de comprar?',
    answer:
      'Sí, siempre. Antes de confirmar cualquier pago te enviamos por WhatsApp fotografías y video actual de la tarima o caja exacta que se te va a enviar o entregar en almacén.',
    topic: getFallbackOption('faq-topic', 'compras'),
  },
  {
    id: 'faq-3',
    question: '¿Hacen envíos a toda la República Mexicana y cómo se cotiza el flete?',
    answer:
      'Sí, enviamos a los 32 estados mediante paquetería y transporte consolidado para pallets. Solo compártenos tu código postal por WhatsApp o en el formulario de cotización para darte el costo exacto y tiempo estimado de entrega.',
    topic: getFallbackOption('faq-topic', 'envios'),
  },
  {
    id: 'faq-4',
    question: '¿Cuál es la compra mínima? ¿Venden a menudeo y a empresas?',
    answer:
      'Atendemos tres modalidades: cajas de inicio para menudeo/emprendedores, pallets completos de mayoreo y pedidos institucionales a medida para empresas y comercios establecidos.',
    topic: getFallbackOption('faq-topic', 'compras'),
  },
  {
    id: 'faq-5',
    question: '¿Emiten factura fiscal (CFDI) y qué formas de pago aceptan?',
    answer:
      'Aceptamos transferencia electrónica (SPEI), depósito y pago en almacén previa cita. Si requieres factura CFDI, indícalo al momento de tu cotización para proporcionarte el desglose correspondiente.',
    topic: getFallbackOption('faq-topic', 'pagos'),
  },
  {
    id: 'faq-6',
    question: '¿Cómo funciona la atención posventa en mercancía de liquidación?',
    answer:
      'Al tratarse de saldos y liquidaciones, detallamos las condiciones desde antes de cerrar la compra. Además, te acompañamos durante el tránsito y recepción para verificar que tu tarima llegue íntegra y ayudarte en futuras reposiciones.',
    topic: getFallbackOption('faq-topic', 'garantia'),
  },
]

export const FALLBACK_LEGAL_PAGES: Record<string, LegalPageItem> = {
  privacidad: {
    id: 'legal-privacidad',
    title: 'Política de Privacidad',
    slug: 'privacidad',
    summary:
      'Aviso de privacidad sobre el tratamiento de datos de contacto y cotizaciones en Hamsco Store México (hamsco.mx).',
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
                text: 'Puedes ejercer tus derechos ARCO (Acceso, Rectificación, Cancelación y Oposición) escribiendo a ventas@hamsco.mx. Edita este texto desde PayloadCMS en la colección Páginas (tipo: Documento legal).',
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
