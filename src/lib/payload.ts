import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import {
  FALLBACK_CATALOG_OPTIONS,
  FALLBACK_CATEGORIES,
  FALLBACK_FAQS,
  FALLBACK_HOME_PAGE,
  FALLBACK_LEGAL_PAGES,
  FALLBACK_LOTS,
  FALLBACK_SERVICE_PAGES,
  FALLBACK_SITE_SETTINGS,
  getFallbackOption,
  type BreadcrumbItem,
  type CategoryItem,
  type CmsPageItem,
  type FaqItem,
  type HomePageData,
  type LegalPageItem,
  type LotItem,
  type MediaItem,
  type PageBlockItem,
  type PortadaElementBlock,
  type SeoMeta,
  type SiteSettingsData,
  type TestimonialItem,
} from './fallback-data'
import type { CatalogOptionGroup, CatalogOptionItem } from './format'

let payloadPromise: Promise<Payload> | null = null

export async function getPayloadClient(): Promise<Payload | null> {
  if (!process.env.DATABASE_URI) {
    return null
  }
  try {
    if (!payloadPromise) {
      payloadPromise = getPayload({ config })
    }
    return await payloadPromise
  } catch {
    payloadPromise = null
    return null
  }
}

function toMediaItem(media: unknown): MediaItem | null {
  if (!media || typeof media !== 'object') return null
  const m = media as Record<string, unknown>
  if (typeof m.url !== 'string' || !m.url) return null
  return {
    url: m.url,
    alt:
      typeof m.textoAlt === 'string' && m.textoAlt
        ? m.textoAlt
        : typeof m.alt === 'string' && m.alt
          ? m.alt
          : 'Hamsco Store México',
    caption:
      typeof m.pieDeFoto === 'string'
        ? m.pieDeFoto
        : typeof m.caption === 'string'
          ? m.caption
          : null,
  }
}

function toSeoMeta(raw: unknown): SeoMeta | null {
  if (!raw || typeof raw !== 'object') return null
  const m = raw as Record<string, unknown>
  const title = typeof m.title === 'string' && m.title.trim() ? m.title.trim() : null
  const description =
    typeof m.description === 'string' && m.description.trim() ? m.description.trim() : null
  const image = toMediaItem(m.image)
  if (!title && !description && !image) return null
  return { title, description, image }
}

function toOriginOption(raw: unknown): CatalogOptionItem {
  if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>
    const slug = typeof o.slug === 'string' && o.slug ? o.slug : 'mixto'
    const label = typeof o.nombre === 'string' && o.nombre ? o.nombre : slug
    return {
      id: (o.id as string | number) ?? `origin:${slug}`,
      group: 'origin',
      slug,
      label,
      badgeTone: 'neutral',
      description: typeof o.descripcion === 'string' ? o.descripcion : null,
      active: o.activo !== false,
      sortOrder: typeof o.orden === 'number' ? o.orden : 0,
    }
  }
  if (typeof raw === 'string' && raw.trim()) {
    return getFallbackOption('origin', raw.trim())
  }
  return getFallbackOption('origin', 'mixto')
}

function toSelectOption(
  raw: unknown,
  group: CatalogOptionGroup,
  fallbackSlug: string,
): CatalogOptionItem {
  if (typeof raw === 'string' && raw.trim()) {
    return getFallbackOption(group, raw.trim())
  }
  return getFallbackOption(group, fallbackSlug)
}

function toCategoryItem(cat: unknown): CategoryItem {
  if (cat && typeof cat === 'object') {
    const c = cat as Record<string, unknown>
    const rawCrumbs = Array.isArray(c.breadcrumbs) ? c.breadcrumbs : []
    const breadcrumbs: BreadcrumbItem[] = rawCrumbs
      .map((b) => {
        const item = b as Record<string, unknown>
        if (typeof item.label !== 'string' || !item.label) return null
        return {
          label: item.label,
          url: typeof item.url === 'string' && item.url ? item.url : '/catalogo',
        }
      })
      .filter((x): x is BreadcrumbItem => x !== null)

    return {
      id: (c.id as string | number) ?? 'cat',
      name: typeof c.nombre === 'string' ? c.nombre : 'General',
      slug: typeof c.slug === 'string' ? c.slug : 'general',
      description: typeof c.descripcion === 'string' ? c.descripcion : null,
      breadcrumbs: breadcrumbs.length > 0 ? breadcrumbs : undefined,
    }
  }
  return { id: 'general', name: 'General', slug: 'general', description: null }
}

function mapLot(doc: Record<string, unknown>): LotItem {
  const rawGallery = Array.isArray(doc.galeria) ? doc.galeria : []
  const modoPrecio = doc.modoPrecio === 'rango' ? 'rango' : 'unico'
  const precio = typeof doc.precio === 'number' ? doc.precio : null
  const precioMin =
    modoPrecio === 'rango'
      ? Number(doc.precioMin ?? precio ?? 0)
      : Number(precio ?? doc.precioMin ?? 0)
  const precioMax =
    modoPrecio === 'rango' && typeof doc.precioMax === 'number' ? doc.precioMax : null

  return {
    id: doc.id as string | number,
    title: String(doc.titulo ?? ''),
    sku: typeof doc.sku === 'string' ? doc.sku : null,
    slug: String(doc.slug ?? ''),
    category: toCategoryItem(doc.categoria),
    origin: toOriginOption(doc.origen),
    modality: toSelectOption(doc.modalidad, 'modality', 'mayoreo'),
    condition: toSelectOption(doc.condicion, 'condition', 'mixto-ab'),
    availability: toSelectOption(doc.disponibilidad, 'availability', 'disponible'),
    featured: Boolean(doc.destacado),
    pricingMode: modoPrecio,
    price: precio,
    priceMin: precioMin,
    priceMax: precioMax,
    retailValueEstimate: typeof doc.valorRetail === 'number' ? doc.valorRetail : null,
    estimatedPieces: typeof doc.piezasEstimadas === 'string' ? doc.piezasEstimadas : null,
    shortDescription: String(doc.resumen ?? ''),
    description: doc.descripcion ?? null,
    highlights: [],
    purchaseConditions: null,
    coverImage: toMediaItem(doc.imagenPortada),
    gallery: rawGallery
      .map((entry) => {
        const img = toMediaItem(entry)
        if (!img) return null
        return {
          image: img,
          caption: img.caption ?? null,
        }
      })
      .filter((x): x is { image: MediaItem; caption: string | null } => x !== null),
    whatsappCustomMessage:
      typeof doc.mensajeWhatsapp === 'string' ? doc.mensajeWhatsapp : null,
    meta: toSeoMeta(doc.meta),
  }
}

function mapCmsPage(doc: Record<string, unknown>): CmsPageItem {
  const rawSecciones = Array.isArray(doc.secciones) ? doc.secciones : []

  const secciones: PageBlockItem[] = rawSecciones
    .map((b): PageBlockItem | null => {
      if (!b || typeof b !== 'object') return null
      const block = b as Record<string, unknown>
      switch (block.blockType) {
        case 'portada': {
          const rawElementos = Array.isArray(block.elementosPortada) ? block.elementosPortada : []
          const elementosPortada: PortadaElementBlock[] = rawElementos
            .map((item): PortadaElementBlock | null => {
              if (!item || typeof item !== 'object') return null
              const row = item as Record<string, unknown>
              switch (row.blockType) {
                case 'destacado': {
                  const texto = typeof row.texto === 'string' ? row.texto.trim() : ''
                  return texto ? { blockType: 'destacado', texto } : null
                }
                case 'accesoRapido': {
                  const etiqueta = typeof row.etiqueta === 'string' ? row.etiqueta.trim() : ''
                  const url = typeof row.url === 'string' ? row.url.trim() : ''
                  return etiqueta && url ? { blockType: 'accesoRapido', etiqueta, url } : null
                }
                case 'indicadorScroll': {
                  const texto = typeof row.texto === 'string' ? row.texto.trim() : ''
                  return texto ? { blockType: 'indicadorScroll', texto } : null
                }
                case 'pieImagen': {
                  const textoIzquierda =
                    typeof row.textoIzquierda === 'string' ? row.textoIzquierda.trim() : ''
                  const textoDerecha =
                    typeof row.textoDerecha === 'string' && row.textoDerecha.trim()
                      ? row.textoDerecha.trim()
                      : null
                  return textoIzquierda
                    ? { blockType: 'pieImagen', textoIzquierda, textoDerecha }
                    : null
                }
                default:
                  return null
              }
            })
            .filter((x): x is PortadaElementBlock => x !== null)

          return {
            blockType: 'portada',
            etiqueta: typeof block.etiqueta === 'string' ? block.etiqueta : null,
            encabezado: String(block.encabezado ?? ''),
            subtitulo: typeof block.subtitulo === 'string' ? block.subtitulo : null,
            botonPrimarioTexto:
              typeof block.botonPrimarioTexto === 'string' ? block.botonPrimarioTexto : null,
            botonPrimarioUrl:
              typeof block.botonPrimarioUrl === 'string' ? block.botonPrimarioUrl : null,
            botonSecundarioTexto:
              typeof block.botonSecundarioTexto === 'string' ? block.botonSecundarioTexto : null,
            botonSecundarioUrl:
              typeof block.botonSecundarioUrl === 'string' ? block.botonSecundarioUrl : null,
            mensajeWhatsapp:
              typeof block.mensajeWhatsapp === 'string' ? block.mensajeWhatsapp : null,
            imagen: toMediaItem(block.imagen),
            elementosPortada,
          }
        }
        case 'contenido':
          return {
            blockType: 'contenido',
            encabezado: typeof block.encabezado === 'string' ? block.encabezado : null,
            estilo: block.estilo === 'aviso' ? 'aviso' : 'normal',
            cuerpo: block.cuerpo ?? null,
          }
        case 'metricas':
          return {
            blockType: 'metricas',
            elementos: Array.isArray(block.elementos)
              ? block.elementos.map((el) => ({
                  valor: String((el as Record<string, unknown>).valor ?? ''),
                  etiqueta: String((el as Record<string, unknown>).etiqueta ?? ''),
                }))
              : [],
          }
        case 'pilares':
          return {
            blockType: 'pilares',
            etiqueta: typeof block.etiqueta === 'string' ? block.etiqueta : null,
            encabezado: typeof block.encabezado === 'string' ? block.encabezado : null,
            subtitulo: typeof block.subtitulo === 'string' ? block.subtitulo : null,
            elementos: Array.isArray(block.elementos)
              ? block.elementos.map((el) => {
                  const row = el as Record<string, unknown>
                  return {
                    etiqueta: typeof row.etiqueta === 'string' ? row.etiqueta : null,
                    titulo: String(row.titulo ?? ''),
                    descripcion: String(row.descripcion ?? ''),
                    enlaceTexto: typeof row.enlaceTexto === 'string' ? row.enlaceTexto : null,
                    enlaceUrl: typeof row.enlaceUrl === 'string' ? row.enlaceUrl : null,
                  }
                })
              : [],
          }
        case 'pasos':
          return {
            blockType: 'pasos',
            etiqueta: typeof block.etiqueta === 'string' ? block.etiqueta : null,
            encabezado: typeof block.encabezado === 'string' ? block.encabezado : null,
            subtitulo: typeof block.subtitulo === 'string' ? block.subtitulo : null,
            elementos: Array.isArray(block.elementos)
              ? block.elementos.map((el) => ({
                  numero:
                    typeof (el as Record<string, unknown>).numero === 'string'
                      ? String((el as Record<string, unknown>).numero)
                      : null,
                  titulo: String((el as Record<string, unknown>).titulo ?? ''),
                  descripcion: String((el as Record<string, unknown>).descripcion ?? ''),
                }))
              : [],
          }
        case 'lotesDestacados':
          return {
            blockType: 'lotesDestacados',
            etiqueta: typeof block.etiqueta === 'string' ? block.etiqueta : null,
            encabezado: String(block.encabezado ?? ''),
            subtitulo: typeof block.subtitulo === 'string' ? block.subtitulo : null,
            soloDestacados: block.soloDestacados !== false,
            limite: typeof block.limite === 'number' ? block.limite : 6,
          }
        case 'testimonios':
          return {
            blockType: 'testimonios',
            etiqueta: typeof block.etiqueta === 'string' ? block.etiqueta : null,
            encabezado: String(block.encabezado ?? ''),
            limite: typeof block.limite === 'number' ? block.limite : 3,
          }
        case 'preguntasFrecuentes':
          return {
            blockType: 'preguntasFrecuentes',
            etiqueta: typeof block.etiqueta === 'string' ? block.etiqueta : null,
            encabezado: String(block.encabezado ?? ''),
            tema: typeof block.tema === 'string' ? block.tema : 'todos',
            limite: typeof block.limite === 'number' ? block.limite : 6,
            elementosPersonalizados: Array.isArray(block.elementosPersonalizados)
              ? block.elementosPersonalizados
                  .map((item) => {
                    const row = item as Record<string, unknown>
                    const pregunta = String(row.pregunta ?? '').trim()
                    const respuesta = String(row.respuesta ?? '').trim()
                    if (!pregunta || !respuesta) return null
                    return { pregunta, respuesta }
                  })
                  .filter((x): x is { pregunta: string; respuesta: string } => x !== null)
              : undefined,
          }
        case 'llamadoAccion':
          return {
            blockType: 'llamadoAccion',
            encabezado: String(block.encabezado ?? ''),
            descripcion: typeof block.descripcion === 'string' ? block.descripcion : null,
            botonTexto: typeof block.botonTexto === 'string' ? block.botonTexto : null,
            botonUrl: typeof block.botonUrl === 'string' ? block.botonUrl : null,
            botonSecundarioTexto:
              typeof block.botonSecundarioTexto === 'string' ? block.botonSecundarioTexto : null,
            botonSecundarioUrl:
              typeof block.botonSecundarioUrl === 'string' ? block.botonSecundarioUrl : null,
            mensajeWhatsapp:
              typeof block.mensajeWhatsapp === 'string' ? block.mensajeWhatsapp : null,
            tema: block.tema === 'claro' ? 'claro' : 'marino',
          }
        case 'formulario':
          return {
            blockType: 'formulario',
            etiqueta: typeof block.etiqueta === 'string' ? block.etiqueta : null,
            encabezado: typeof block.encabezado === 'string' ? block.encabezado : null,
            introduccion: typeof block.introduccion === 'string' ? block.introduccion : null,
            formulario: block.formulario ?? null,
          }
        default:
          return null
      }
    })
    .filter((x): x is PageBlockItem => x !== null)

  return {
    id: doc.id as string | number,
    title: String(doc.titulo ?? ''),
    slug: String(doc.slug ?? ''),
    tipo:
      doc.tipo === 'inicio' ||
      doc.tipo === 'nosotros' ||
      doc.tipo === 'servicios' ||
      doc.tipo === 'contacto' ||
      doc.tipo === 'legal'
        ? doc.tipo
        : 'inicio',
    summary: typeof doc.resumen === 'string' ? doc.resumen : null,
    secciones,
    mostrarEnMenu: Boolean(doc.mostrarEnMenu),
    mostrarEnPie: Boolean(doc.mostrarEnPie),
    orden: typeof doc.orden === 'number' ? doc.orden : 0,
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : undefined,
    meta: toSeoMeta(doc.meta),
  }
}

export async function getCatalogOptions(
  group?: CatalogOptionGroup,
): Promise<CatalogOptionItem[]> {
  if (group && group !== 'origin') {
    return FALLBACK_CATALOG_OPTIONS.filter((o) => o.group === group)
  }

  const fallbackOrigins = FALLBACK_CATALOG_OPTIONS.filter((o) => o.group === 'origin')
  const payload = await getPayloadClient()
  if (!payload) {
    return group ? fallbackOrigins : FALLBACK_CATALOG_OPTIONS
  }

  try {
    const res = await payload.find({
      collection: 'origenes',
      overrideAccess: false,
      sort: 'orden',
      limit: 100,
      where: {
        activo: { equals: true },
      },
    })
    const origins =
      res.docs.length > 0
        ? res.docs.map((doc) => toOriginOption(doc as unknown as Record<string, unknown>))
        : fallbackOrigins
    if (group === 'origin') return origins
    return [...origins, ...FALLBACK_CATALOG_OPTIONS.filter((o) => o.group !== 'origin')]
  } catch {
    return group ? fallbackOrigins : FALLBACK_CATALOG_OPTIONS
  }
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  const payload = await getPayloadClient()
  if (!payload) return FALLBACK_SITE_SETTINGS

  try {
    const doc = (await payload.findGlobal({
      slug: 'configuracion-sitio',
      overrideAccess: false,
      depth: 2,
    })) as unknown as Record<string, unknown>

    if (!doc || !doc.nombreMarca) return FALLBACK_SITE_SETTINGS

    const logoLight = toMediaItem(doc.logoClaro)
    const logoNegative = toMediaItem(doc.logoNegativo)
    const rawSocial: unknown[] | null = Array.isArray(doc.redesSociales)
      ? doc.redesSociales
      : null
    const rawGtag = typeof doc.gtagId === 'string' ? doc.gtagId.trim() : ''

    return {
      brandName: String(doc.nombreMarca || FALLBACK_SITE_SETTINGS.brandName),
      tagline: String(doc.eslogan || FALLBACK_SITE_SETTINGS.tagline),
      announcementBar: String(doc.barraAviso || FALLBACK_SITE_SETTINGS.announcementBar),
      logoLightUrl: logoLight?.url ?? null,
      logoNegativeUrl: logoNegative?.url ?? null,
      whatsappNumber: String(doc.numeroWhatsapp || FALLBACK_SITE_SETTINGS.whatsappNumber),
      whatsappDefaultMessage: String(
        doc.mensajeWhatsappDefault || FALLBACK_SITE_SETTINGS.whatsappDefaultMessage,
      ),
      phoneDisplay: String(doc.telefonoVisible || FALLBACK_SITE_SETTINGS.phoneDisplay),
      email: String(doc.correo || FALLBACK_SITE_SETTINGS.email),
      warehouseAddress: String(doc.direccionAlmacen || FALLBACK_SITE_SETTINGS.warehouseAddress),
      businessHours: String(doc.horarioAtencion || FALLBACK_SITE_SETTINGS.businessHours),
      gtagId: rawGtag || null,
      socialLinks:
        rawSocial !== null
          ? rawSocial.map((s) => {
              const row = s as Record<string, unknown>
              const plat = toSelectOption(row.plataforma, 'social-platform', 'instagram')
              const customLabel =
                typeof row.etiqueta === 'string' && row.etiqueta.trim()
                  ? row.etiqueta.trim()
                  : null
              return {
                platform: customLabel || plat.label,
                platformSlug: plat.slug,
                url: String(row.url ?? '#'),
              }
            })
          : FALLBACK_SITE_SETTINGS.socialLinks,
    }
  } catch {
    return FALLBACK_SITE_SETTINGS
  }
}

export async function getHomePageData(): Promise<HomePageData> {
  const payload = await getPayloadClient()
  if (!payload) return FALLBACK_HOME_PAGE

  try {
    const res = await payload.find({
      collection: 'paginas',
      overrideAccess: false,
      depth: 2,
      limit: 1,
      where: {
        slug: { equals: 'inicio' },
      },
    })

    if (!res.docs.length) return FALLBACK_HOME_PAGE
    const page = mapCmsPage(res.docs[0] as unknown as Record<string, unknown>)

    const portadaBlock = page.secciones.find(
      (b): b is Extract<PageBlockItem, { blockType: 'portada' }> => b.blockType === 'portada',
    )
    const metricsBlock = page.secciones.find(
      (b): b is Extract<PageBlockItem, { blockType: 'metricas' }> => b.blockType === 'metricas',
    )
    const pillarsBlock = page.secciones.find(
      (b): b is Extract<PageBlockItem, { blockType: 'pilares' }> => b.blockType === 'pilares',
    )
    const stepsBlock = page.secciones.find(
      (b): b is Extract<PageBlockItem, { blockType: 'pasos' }> => b.blockType === 'pasos',
    )
    const ctaBlock = page.secciones.find(
      (b): b is Extract<PageBlockItem, { blockType: 'llamadoAccion' }> =>
        b.blockType === 'llamadoAccion',
    )

    return {
      hero: {
        badge: portadaBlock?.etiqueta || FALLBACK_HOME_PAGE.hero.badge,
        title: portadaBlock?.encabezado || page.title || FALLBACK_HOME_PAGE.hero.title,
        subtitle: portadaBlock?.subtitulo || page.summary || FALLBACK_HOME_PAGE.hero.subtitle,
        primaryCtaLabel:
          portadaBlock?.botonPrimarioTexto || FALLBACK_HOME_PAGE.hero.primaryCtaLabel,
        secondaryCtaLabel:
          portadaBlock?.botonSecundarioTexto || FALLBACK_HOME_PAGE.hero.secondaryCtaLabel,
        heroImage: portadaBlock?.imagen ?? null,
      },
      metrics:
        metricsBlock && metricsBlock.elementos.length > 0
          ? metricsBlock.elementos.map((m) => ({ value: m.valor, label: m.etiqueta }))
          : FALLBACK_HOME_PAGE.metrics,
      pillars:
        pillarsBlock && pillarsBlock.elementos.length > 0
          ? pillarsBlock.elementos.map((p) => ({ title: p.titulo, description: p.descripcion }))
          : FALLBACK_HOME_PAGE.pillars,
      howToBuySteps:
        stepsBlock && stepsBlock.elementos.length > 0
          ? stepsBlock.elementos.map((s, idx) => ({
              stepNumber: s.numero || String(idx + 1).padStart(2, '0'),
              title: s.titulo,
              description: s.descripcion,
            }))
          : FALLBACK_HOME_PAGE.howToBuySteps,
      closingBanner: {
        title: ctaBlock?.encabezado || FALLBACK_HOME_PAGE.closingBanner.title,
        description: ctaBlock?.descripcion || FALLBACK_HOME_PAGE.closingBanner.description,
        ctaLabel: ctaBlock?.botonTexto || FALLBACK_HOME_PAGE.closingBanner.ctaLabel,
      },
      meta: page.meta,
    }
  } catch {
    return FALLBACK_HOME_PAGE
  }
}

export async function getPageBySlug(slug: string): Promise<CmsPageItem | null> {
  const payload = await getPayloadClient()
  if (!payload) return null

  try {
    const res = await payload.find({
      collection: 'paginas',
      overrideAccess: false,
      depth: 2,
      limit: 1,
      where: {
        slug: { equals: slug },
        tipo: { not_equals: 'legal' },
      },
    })
    if (!res.docs.length) return null
    return mapCmsPage(res.docs[0] as unknown as Record<string, unknown>)
  } catch {
    return null
  }
}

export async function getServicePageBySlug(slug: string): Promise<CmsPageItem | null> {
  const fallback = FALLBACK_SERVICE_PAGES[slug] ?? null
  const payload = await getPayloadClient()
  if (!payload) return fallback

  try {
    const res = await payload.find({
      collection: 'paginas',
      overrideAccess: false,
      depth: 2,
      limit: 1,
      where: {
        slug: { equals: slug },
        tipo: { equals: 'servicios' },
      },
    })
    if (res.docs.length > 0) {
      return mapCmsPage(res.docs[0] as unknown as Record<string, unknown>)
    }
    return fallback
  } catch {
    return fallback
  }
}

export async function getServicePages(): Promise<CmsPageItem[]> {
  const fallbackList = Object.values(FALLBACK_SERVICE_PAGES).sort(
    (a, b) => (a.orden ?? 0) - (b.orden ?? 0),
  )
  const payload = await getPayloadClient()
  if (!payload) return fallbackList

  try {
    const res = await payload.find({
      collection: 'paginas',
      overrideAccess: false,
      depth: 1,
      sort: 'orden',
      limit: 20,
      where: {
        tipo: { equals: 'servicios' },
      },
    })
    if (res.docs.length > 0) {
      return res.docs.map((doc) => mapCmsPage(doc as unknown as Record<string, unknown>))
    }
    return fallbackList
  } catch {
    return fallbackList
  }
}

export async function getCategories(): Promise<CategoryItem[]> {
  const payload = await getPayloadClient()
  if (!payload) return FALLBACK_CATEGORIES

  try {
    const res = await payload.find({
      collection: 'categorias',
      overrideAccess: false,
      sort: 'orden',
      limit: 50,
    })
    if (!res.docs.length) return FALLBACK_CATEGORIES
    return res.docs.map((doc) => toCategoryItem(doc))
  } catch {
    return FALLBACK_CATEGORIES
  }
}

export async function getLots(options?: {
  featuredOnly?: boolean
  limit?: number
}): Promise<LotItem[]> {
  const payload = await getPayloadClient()
  if (!payload) {
    const list = options?.featuredOnly
      ? FALLBACK_LOTS.filter((l) => l.featured)
      : FALLBACK_LOTS
    return options?.limit ? list.slice(0, options.limit) : list
  }

  try {
    const res = await payload.find({
      collection: 'lotes',
      overrideAccess: false,
      depth: 2,
      limit: options?.limit ?? 100,
      sort: '-createdAt',
      ...(options?.featuredOnly ? { where: { destacado: { equals: true } } } : {}),
    })
    if (!res.docs.length) {
      const list = options?.featuredOnly
        ? FALLBACK_LOTS.filter((l) => l.featured)
        : FALLBACK_LOTS
      return options?.limit ? list.slice(0, options.limit) : list
    }
    return res.docs.map((doc) => mapLot(doc as unknown as Record<string, unknown>))
  } catch {
    const list = options?.featuredOnly
      ? FALLBACK_LOTS.filter((l) => l.featured)
      : FALLBACK_LOTS
    return options?.limit ? list.slice(0, options.limit) : list
  }
}

export async function getLotBySlug(slug: string): Promise<LotItem | null> {
  const payload = await getPayloadClient()
  if (!payload) {
    return FALLBACK_LOTS.find((l) => l.slug === slug) ?? null
  }

  try {
    const res = await payload.find({
      collection: 'lotes',
      overrideAccess: false,
      depth: 2,
      limit: 1,
      where: { slug: { equals: slug } },
    })
    if (res.docs.length > 0) {
      return mapLot(res.docs[0] as unknown as Record<string, unknown>)
    }
    return FALLBACK_LOTS.find((l) => l.slug === slug) ?? null
  } catch {
    return FALLBACK_LOTS.find((l) => l.slug === slug) ?? null
  }
}

export async function getTestimonials(): Promise<TestimonialItem[]> {
  const payload = await getPayloadClient()
  if (!payload) return []

  try {
    const res = await payload.find({
      collection: 'testimonios',
      overrideAccess: false,
      depth: 2,
      limit: 12,
    })
    if (!res.docs.length) return []
    return res.docs.map((doc) => {
      const d = doc as unknown as Record<string, unknown>
      const buyer = toSelectOption(d.tipoComprador, 'buyer-type', 'revendedor')
      return {
        id: d.id as string | number,
        authorName: String(d.nombreCliente ?? ''),
        city: String(d.ciudad ?? ''),
        buyerType: buyer.label,
        buyerTypeSlug: buyer.slug,
        rating: Number(d.calificacion ?? 5),
        quote: String(d.comentario ?? ''),
        purchasedLotSummary: typeof d.loteAdquirido === 'string' ? d.loteAdquirido : null,
        photo: toMediaItem(d.foto),
      }
    })
  } catch {
    return []
  }
}

export async function getFaqs(): Promise<FaqItem[]> {
  const payload = await getPayloadClient()
  if (!payload) return FALLBACK_FAQS

  try {
    const res = await payload.find({
      collection: 'preguntas-frecuentes',
      overrideAccess: false,
      depth: 1,
      sort: 'orden',
      limit: 50,
    })
    if (!res.docs.length) return FALLBACK_FAQS
    return res.docs.map((doc) => {
      const d = doc as unknown as Record<string, unknown>
      return {
        id: d.id as string | number,
        question: String(d.pregunta ?? ''),
        answer: String(d.respuesta ?? ''),
        topic: toSelectOption(d.tema, 'faq-topic', 'compras'),
      }
    })
  } catch {
    return FALLBACK_FAQS
  }
}

export async function getLegalPageBySlug(slug: string): Promise<LegalPageItem | null> {
  const payload = await getPayloadClient()
  if (!payload) return FALLBACK_LEGAL_PAGES[slug] ?? null

  try {
    const res = await payload.find({
      collection: 'paginas',
      overrideAccess: false,
      depth: 1,
      limit: 1,
      where: {
        slug: { equals: slug },
        tipo: { equals: 'legal' },
      },
    })
    if (res.docs.length > 0) {
      const page = mapCmsPage(res.docs[0] as unknown as Record<string, unknown>)
      const contentBlock = page.secciones.find(
        (b): b is Extract<PageBlockItem, { blockType: 'contenido' }> => b.blockType === 'contenido',
      )
      return {
        id: page.id,
        title: page.title,
        slug: page.slug,
        summary: page.summary,
        content: contentBlock?.cuerpo ?? null,
        updatedAt: page.updatedAt,
        meta: page.meta,
      }
    }
    return FALLBACK_LEGAL_PAGES[slug] ?? null
  } catch {
    return FALLBACK_LEGAL_PAGES[slug] ?? null
  }
}

export interface SearchResultItem {
  id: string | number
  title: string
  summary: string
  collection: 'lotes' | 'categorias' | 'paginas' | 'preguntas-frecuentes'
  href: string
  origin?: string | null
}

function buildSearchHref(collection: string, slug: string, tipo?: string): string {
  switch (collection) {
    case 'lotes':
      return slug ? `/catalogo/${slug}` : '/catalogo'
    case 'categorias':
      return slug ? `/catalogo?categoria=${slug}` : '/catalogo'
    case 'preguntas-frecuentes':
      return '/preguntas-frecuentes'
    case 'paginas':
      if (!slug || slug === 'inicio') return '/'
      if (tipo === 'legal') return `/legal/${slug}`
      if (tipo === 'servicios' && slug !== 'servicios') return `/servicios/${slug}`
      return `/${slug}`
    default:
      return '/'
  }
}

export async function searchSite(query: string): Promise<SearchResultItem[]> {
  const q = query.trim()
  if (!q) return []

  const payload = await getPayloadClient()
  if (payload) {
    try {
      const res = await payload.find({
        collection: 'search',
        overrideAccess: false,
        depth: 1,
        limit: 30,
        sort: '-priority',
        where: {
          or: [{ title: { like: q } }, { resumen: { like: q } }],
        },
      })
      if (res.docs.length > 0) {
        return res.docs.map((doc) => {
          const d = doc as unknown as Record<string, unknown>
          const docRef = d.doc as
            | { relationTo?: string; value?: Record<string, unknown> | number | string }
            | undefined
          const rel = docRef?.relationTo || 'lotes'
          const collection = (
            rel === 'lotes' ||
            rel === 'categorias' ||
            rel === 'paginas' ||
            rel === 'preguntas-frecuentes'
              ? rel
              : 'lotes'
          ) as SearchResultItem['collection']
          const slug = typeof d.slug === 'string' ? d.slug : ''
          const tipo =
            docRef?.value && typeof docRef.value === 'object'
              ? String((docRef.value as Record<string, unknown>).tipo ?? '')
              : undefined
          return {
            id: d.id as string | number,
            title: String(d.title ?? ''),
            summary: typeof d.resumen === 'string' ? d.resumen : '',
            collection,
            href: buildSearchHref(collection, slug, tipo),
            origin: typeof d.origen === 'string' && d.origen ? d.origen : null,
          }
        })
      }
    } catch {
      // Fallback a búsqueda local
    }
  }

  const lower = q.toLowerCase()
  const results: SearchResultItem[] = []

  for (const lot of FALLBACK_LOTS) {
    if (
      `${lot.title} ${lot.shortDescription} ${lot.sku ?? ''} ${lot.origin.label} ${lot.origin.slug}`
        .toLowerCase()
        .includes(lower)
    ) {
      results.push({
        id: lot.id,
        title: lot.title,
        summary: lot.shortDescription,
        collection: 'lotes',
        href: `/catalogo/${lot.slug}`,
        origin: lot.origin.label,
      })
    }
  }
  for (const cat of FALLBACK_CATEGORIES) {
    if (`${cat.name} ${cat.description ?? ''}`.toLowerCase().includes(lower)) {
      results.push({
        id: cat.id,
        title: cat.name,
        summary: cat.description ?? '',
        collection: 'categorias',
        href: `/catalogo?categoria=${cat.slug}`,
      })
    }
  }
  for (const faq of FALLBACK_FAQS) {
    if (`${faq.question} ${faq.answer}`.toLowerCase().includes(lower)) {
      results.push({
        id: faq.id,
        title: faq.question,
        summary: faq.answer,
        collection: 'preguntas-frecuentes',
        href: '/preguntas-frecuentes',
      })
    }
  }
  for (const service of Object.values(FALLBACK_SERVICE_PAGES)) {
    if (`${service.title} ${service.summary ?? ''}`.toLowerCase().includes(lower)) {
      results.push({
        id: service.id,
        title: service.title,
        summary: service.summary ?? '',
        collection: 'paginas',
        href: service.slug === 'servicios' ? '/servicios' : `/servicios/${service.slug}`,
      })
    }
  }
  for (const legal of Object.values(FALLBACK_LEGAL_PAGES)) {
    if (`${legal.title} ${legal.summary ?? ''}`.toLowerCase().includes(lower)) {
      results.push({
        id: legal.id,
        title: legal.title,
        summary: legal.summary ?? '',
        collection: 'paginas',
        href: `/legal/${legal.slug}`,
      })
    }
  }

  return results
}

export async function getRedirectForPath(
  pathname: string,
): Promise<{ destination: string; permanent: boolean } | null> {
  const payload = await getPayloadClient()
  if (!payload) return null

  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  const withoutTrailing = normalized.length > 1 ? normalized.replace(/\/+$/, '') : normalized

  try {
    const res = await payload.find({
      collection: 'redirects',
      overrideAccess: false,
      depth: 1,
      limit: 1,
      where: {
        from: {
          in: [normalized, withoutTrailing],
        },
      },
    })

    if (!res.docs.length) return null
    const doc = res.docs[0] as unknown as Record<string, unknown>
    const to = doc.to as
      | {
          type?: string
          url?: string
          reference?: { relationTo?: string; value?: string | Record<string, unknown> }
        }
      | undefined
    const permanent = doc.type !== '302'

    if (to?.type === 'custom' && typeof to.url === 'string' && to.url.trim()) {
      return { destination: to.url.trim(), permanent }
    }

    if (to?.type === 'reference' && to.reference?.value && typeof to.reference.value === 'object') {
      const refDoc = to.reference.value
      const slug = typeof refDoc.slug === 'string' ? refDoc.slug : ''
      const tipo = typeof refDoc.tipo === 'string' ? refDoc.tipo : undefined
      const rel = to.reference.relationTo || ''
      return {
        destination: buildSearchHref(rel, slug, tipo),
        permanent,
      }
    }

    return null
  } catch {
    return null
  }
}
