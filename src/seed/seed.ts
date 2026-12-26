import 'dotenv/config'
import { getPayload } from 'payload'

import {
  FALLBACK_CATALOG_OPTIONS,
  FALLBACK_CATEGORIES,
  FALLBACK_FAQS,
  FALLBACK_HOME_PAGE,
  FALLBACK_LEGAL_PAGES,
  FALLBACK_LOTS,
  FALLBACK_SITE_SETTINGS,
  FALLBACK_TESTIMONIALS,
} from '../lib/fallback-data'
import config from '../payload.config'

function toLexicalParagraphs(lines: string[]) {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: lines.filter(Boolean).map((text) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          {
            type: 'text',
            text,
            format: 0,
            mode: 'normal',
            style: '',
            detail: 0,
            version: 1,
          },
        ],
      })),
    },
  }
}

async function seed() {
  if (!process.env.DATABASE_URI) {
    console.error('Falta DATABASE_URI en .env')
    process.exit(1)
  }

  const payload = await getPayload({ config })

  console.log('1/7 Sembrando orígenes...')
  const originIdBySlug = new Map<string, number>()
  const fallbackOrigins = FALLBACK_CATALOG_OPTIONS.filter((o) => o.group === 'origin')
  for (const origin of fallbackOrigins) {
    const existing = await payload.find({
      collection: 'origenes',
      where: { slug: { equals: origin.slug } },
      limit: 1,
    })
    if (existing.docs.length > 0) {
      originIdBySlug.set(origin.slug, Number(existing.docs[0].id))
    } else {
      const created = await payload.create({
        collection: 'origenes',
        data: {
          nombre: origin.label,
          slug: origin.slug,
          descripcion: origin.description ?? undefined,
          activo: origin.active,
          orden: origin.sortOrder,
        },
      })
      originIdBySlug.set(origin.slug, Number(created.id))
    }
  }

  console.log('2/7 Sembrando configuración global del sitio...')
  await payload.updateGlobal({
    slug: 'configuracion-sitio',
    data: {
      nombreMarca: FALLBACK_SITE_SETTINGS.brandName,
      eslogan: FALLBACK_SITE_SETTINGS.tagline,
      barraAviso: FALLBACK_SITE_SETTINGS.announcementBar,
      numeroWhatsapp: FALLBACK_SITE_SETTINGS.whatsappNumber,
      mensajeWhatsappDefault: FALLBACK_SITE_SETTINGS.whatsappDefaultMessage,
      telefonoVisible: FALLBACK_SITE_SETTINGS.phoneDisplay,
      correo: FALLBACK_SITE_SETTINGS.email,
      direccionAlmacen: FALLBACK_SITE_SETTINGS.warehouseAddress,
      horarioAtencion: FALLBACK_SITE_SETTINGS.businessHours,
      redesSociales: FALLBACK_SITE_SETTINGS.socialLinks.map((s) => ({
        plataforma: s.platformSlug as 'facebook' | 'instagram' | 'tiktok' | 'youtube',
        url: s.url,
      })),
    },
  })

  console.log('3/7 Sembrando categorías...')
  const categoryIdBySlug = new Map<string, number>()
  for (let i = 0; i < FALLBACK_CATEGORIES.length; i++) {
    const cat = FALLBACK_CATEGORIES[i]
    const existing = await payload.find({
      collection: 'categorias',
      where: { slug: { equals: cat.slug } },
      limit: 1,
    })
    if (existing.docs.length > 0) {
      categoryIdBySlug.set(cat.slug, Number(existing.docs[0].id))
    } else {
      const created = await payload.create({
        collection: 'categorias',
        data: {
          nombre: cat.name,
          slug: cat.slug,
          descripcion: cat.description ?? undefined,
          orden: i + 1,
        },
      })
      categoryIdBySlug.set(cat.slug, Number(created.id))
    }
  }

  console.log('4/7 Sembrando lotes y pallets...')
  for (const lot of FALLBACK_LOTS) {
    const existing = await payload.find({
      collection: 'lotes',
      where: { slug: { equals: lot.slug } },
      limit: 1,
    })
    if (existing.docs.length > 0) continue

    const catId = categoryIdBySlug.get(lot.category.slug)
    const originId = originIdBySlug.get(lot.origin.slug)
    if (!catId || !originId) continue

    const detailLines = [
      ...lot.highlights.map((h) => `• ${h.text}`),
      lot.purchaseConditions ?? '',
    ]

    await payload.create({
      collection: 'lotes',
      data: {
        _status: 'published',
        titulo: lot.title,
        sku: lot.sku ?? undefined,
        slug: lot.slug,
        categoria: catId,
        origen: originId,
        modalidad: lot.modality.slug as 'mayoreo' | 'menudeo' | 'institucional',
        condicion: lot.condition.slug as
          | 'nuevo-saldo'
          | 'devolucion-revisada'
          | 'empaque-danado'
          | 'mixto-ab',
        disponibilidad: lot.availability.slug as
          | 'disponible'
          | 'ultimas-unidades'
          | 'bajo-pedido'
          | 'agotado',
        destacado: lot.featured,
        modoPrecio: lot.pricingMode,
        precio: lot.pricingMode === 'unico' ? (lot.price ?? lot.priceMin) : undefined,
        precioMin: lot.pricingMode === 'rango' ? lot.priceMin : undefined,
        precioMax: lot.pricingMode === 'rango' ? (lot.priceMax ?? lot.priceMin) : undefined,
        valorRetail: lot.retailValueEstimate ?? undefined,
        piezasEstimadas: lot.estimatedPieces ?? undefined,
        resumen: lot.shortDescription,
        descripcion: toLexicalParagraphs(detailLines) as never,
      },
    })
  }

  console.log('5/7 Sembrando testimonios...')
  const existingTestimonials = await payload.find({ collection: 'testimonios', limit: 1 })
  if (existingTestimonials.totalDocs === 0) {
    for (const t of FALLBACK_TESTIMONIALS) {
      await payload.create({
        collection: 'testimonios',
        data: {
          _status: 'published',
          nombreCliente: t.authorName,
          ciudad: t.city,
          tipoComprador: (t.buyerTypeSlug || 'revendedor') as
            | 'revendedor'
            | 'tienda'
            | 'menudeo'
            | 'institucional',
          calificacion: t.rating,
          comentario: t.quote,
          loteAdquirido: t.purchasedLotSummary ?? undefined,
        },
      })
    }
  }

  console.log('6/7 Sembrando preguntas frecuentes...')
  const existingFaqs = await payload.find({ collection: 'preguntas-frecuentes', limit: 1 })
  if (existingFaqs.totalDocs === 0) {
    for (let i = 0; i < FALLBACK_FAQS.length; i++) {
      const f = FALLBACK_FAQS[i]
      await payload.create({
        collection: 'preguntas-frecuentes',
        data: {
          pregunta: f.question,
          respuesta: f.answer,
          tema: f.topic.slug as 'compras' | 'envios' | 'pagos' | 'garantia',
          orden: i + 1,
        },
      })
    }
  }

  console.log('7/7 Sembrando páginas (inicio + legales)...')
  const existingHome = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: 'inicio' } },
    limit: 1,
  })
  if (existingHome.docs.length === 0) {
    await payload.create({
      collection: 'paginas',
      data: {
        _status: 'published',
        titulo: 'Inicio',
        slug: 'inicio',
        tipo: 'general',
        resumen: FALLBACK_HOME_PAGE.hero.subtitle,
        portada: {
          etiqueta: FALLBACK_HOME_PAGE.hero.badge,
          encabezado: FALLBACK_HOME_PAGE.hero.title,
          subtitulo: FALLBACK_HOME_PAGE.hero.subtitle,
          botonPrimarioTexto: FALLBACK_HOME_PAGE.hero.primaryCtaLabel,
          botonPrimarioUrl: '/cotizar',
          botonSecundarioTexto: FALLBACK_HOME_PAGE.hero.secondaryCtaLabel,
          botonSecundarioUrl: '/catalogo',
        },
        bloques: [
          {
            blockType: 'metricas',
            elementos: FALLBACK_HOME_PAGE.metrics.map((m) => ({
              valor: m.value,
              etiqueta: m.label,
            })),
          },
          {
            blockType: 'pilares',
            encabezado: 'Nuestros pilares',
            elementos: FALLBACK_HOME_PAGE.pillars.map((p) => ({
              titulo: p.title,
              descripcion: p.description,
            })),
          },
          {
            blockType: 'pasos',
            encabezado: '¿Cómo comprar pallets en Hamsco Store México?',
            elementos: FALLBACK_HOME_PAGE.howToBuySteps.map((s) => ({
              numero: s.stepNumber,
              titulo: s.title,
              descripcion: s.description,
            })),
          },
          {
            blockType: 'llamadoAccion',
            encabezado: FALLBACK_HOME_PAGE.closingBanner.title,
            descripcion: FALLBACK_HOME_PAGE.closingBanner.description,
            botonTexto: FALLBACK_HOME_PAGE.closingBanner.ctaLabel,
            botonUrl: '/cotizar',
            tema: 'marino',
          },
        ],
      },
    })
  }

  for (const legal of Object.values(FALLBACK_LEGAL_PAGES)) {
    const existing = await payload.find({
      collection: 'paginas',
      where: { slug: { equals: legal.slug } },
      limit: 1,
    })
    if (existing.docs.length > 0) continue

    await payload.create({
      collection: 'paginas',
      data: {
        _status: 'published',
        titulo: legal.title,
        slug: legal.slug,
        tipo: 'legal',
        mostrarEnPie: true,
        resumen: legal.summary ?? undefined,
        bloques: [
          {
            blockType: 'contenido',
            cuerpo: legal.content as never,
          },
        ],
      },
    })
  }

  console.log('Seed v2 completado correctamente.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Error ejecutando seed:', err)
  process.exit(1)
})
