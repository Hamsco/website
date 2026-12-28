import type { MediaItem } from './fallback-data'

export type MascotIllustrationKey =
  | 'mayoreo'
  | 'menudeo'
  | 'envios'
  | 'inspeccion'
  | 'soporte'
  | 'catalogo'
  | 'almacen'
  | 'cierre'

export interface MascotIllustration extends MediaItem {
  key: MascotIllustrationKey
  width: number
  height: number
}

export const MASCOT_ILLUSTRATIONS: Record<MascotIllustrationKey, MascotIllustration> = {
  mayoreo: {
    key: 'mayoreo',
    url: '/images/mascot/hamsco-mayoreo.webp',
    alt: 'Mascota HAMSCO con casco empujando un patín hidráulico con pallet emplayado de mayoreo',
    width: 960,
    height: 720,
  },
  menudeo: {
    key: 'menudeo',
    url: '/images/mascot/hamsco-menudeo.webp',
    alt: 'Mascota HAMSCO presentando una caja de inicio de menudeo con productos de hogar y belleza',
    width: 960,
    height: 720,
  },
  envios: {
    key: 'envios',
    url: '/images/mascot/hamsco-envios-cp.webp',
    alt: 'Mascota HAMSCO junto a camioneta de envíos cargada con cajas y pin de entrega por código postal',
    width: 960,
    height: 720,
  },
  inspeccion: {
    key: 'inspeccion',
    url: '/images/mascot/hamsco-inspeccion.webp',
    alt: 'Mascota HAMSCO inspeccionando un lote abierto con lupa y lista de verificación transparente',
    width: 960,
    height: 720,
  },
  soporte: {
    key: 'soporte',
    url: '/images/mascot/hamsco-soporte-posventa.webp',
    alt: 'Mascota HAMSCO con diadema de atención posventa respondiendo cotizaciones y dudas en línea',
    width: 960,
    height: 720,
  },
  catalogo: {
    key: 'catalogo',
    url: '/images/mascot/hamsco-catalogo-categorias.webp',
    alt: 'Mascota HAMSCO en su carrito ámbar rodeada de productos de hogar, tecnología, belleza y mascotas',
    width: 960,
    height: 720,
  },
  almacen: {
    key: 'almacen',
    url: '/images/mascot/hamsco-tienda-almacen.webp',
    alt: 'Mascota HAMSCO dando la bienvenida frente al almacén y piso de venta de Hamsco Store México',
    width: 960,
    height: 720,
  },
  cierre: {
    key: 'cierre',
    url: '/images/mascot/hamsco-cierre-listo.webp',
    alt: 'Mascota HAMSCO celebrando junto a su carrito lleno de bolsas y cajas listas para surtir negocio',
    width: 960,
    height: 720,
  },
}

export function getModalityIllustration(slug: string): MascotIllustration {
  switch (slug) {
    case 'mayoreo':
      return MASCOT_ILLUSTRATIONS.mayoreo
    case 'menudeo':
      return MASCOT_ILLUSTRATIONS.menudeo
    case 'institucional':
      return MASCOT_ILLUSTRATIONS.almacen
    default:
      return MASCOT_ILLUSTRATIONS.catalogo
  }
}

export function getHowToBuyIllustration(stepIndex: number): MascotIllustration {
  const sequence: MascotIllustrationKey[] = ['catalogo', 'envios', 'inspeccion', 'soporte']
  return MASCOT_ILLUSTRATIONS[sequence[stepIndex % sequence.length]]
}

export function getServicePageIllustration(slug?: string | null): MascotIllustration {
  switch (slug) {
    case 'pallets-mayoreo':
      return MASCOT_ILLUSTRATIONS.mayoreo
    case 'venta-menudeo':
      return MASCOT_ILLUSTRATIONS.menudeo
    case 'catalogo-multisectorial':
      return MASCOT_ILLUSTRATIONS.catalogo
    case 'asesoria-emprendedores':
      return MASCOT_ILLUSTRATIONS.soporte
    case 'contacto':
      return MASCOT_ILLUSTRATIONS.almacen
    case 'servicios':
    default:
      return MASCOT_ILLUSTRATIONS.cierre
  }
}

function normalizeHint(text?: string | null): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function matchMascotByKeywords(hint: string): MascotIllustration | null {
  if (!hint.trim()) return null

  /* 1. Rutas explícitas tienen prioridad absoluta */
  if (/\/servicios\/venta-menudeo|modalidad=menudeo/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.menudeo
  }
  if (/\/servicios\/pallets-mayoreo|modalidad=mayoreo/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.mayoreo
  }
  if (/\/servicios\/catalogo-multisectorial/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.catalogo
  }
  if (/\/servicios\/asesoria-emprendedores/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.soporte
  }
  if (/\/contacto|modalidad=institucional/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.almacen
  }
  if (/origen=costco/.test(hint)) {
    return {
      key: 'mayoreo',
      url: '/images/pallets/pallet-costco.jpg',
      alt: 'Referencia de pallet de liquidación origen Costco en Hamsco Store México',
      width: 960,
      height: 720,
    }
  }
  if (/origen=amazon/.test(hint)) {
    return {
      key: 'mayoreo',
      url: '/images/pallets/pallet-amazon.jpg',
      alt: 'Referencia de pallet de liquidación origen Amazon en Hamsco Store México',
      width: 960,
      height: 720,
    }
  }
  if (/origen=walmart/.test(hint)) {
    return {
      key: 'mayoreo',
      url: '/images/pallets/pallet-walmart.jpg',
      alt: 'Referencia de pallet de liquidación origen Walmart en Hamsco Store México',
      width: 960,
      height: 720,
    }
  }

  /* 2. Intenciones específicas antes de palabras genéricas como "tarima" o "volumen" */
  if (/menudeo|por pieza|sin minimos|caja de inicio|probar demanda|rotacion continua/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.menudeo
  }
  if (/envio|flete|fletera|codigo postal|\bcp\b|logistica|ruta|transporte|recoleccion/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.envios
  }
  if (/inspeccion|revision|emplaye|condicion|transparencia|clasificacion|protocolo|foto|evidencia|manifiesto/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.inspeccion
  }
  if (/horario|tienda|almacen|ubicacion|visita|institucional|empresa|cfdi|factura/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.almacen
  }
  if (/asesoria|posventa|soporte|duda|pregunta|atencion|emprendedor|consulta|whatsapp/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.soporte
  }
  if (/catalogo|categoria|hogar|cocina|tecnologia|belleza|mascota|moda|multisectorial|mezcla|canal/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.catalogo
  }
  if (/mayoreo|pallet|tarima|costco|amazon|walmart|volumen/.test(hint)) {
    return MASCOT_ILLUSTRATIONS.mayoreo
  }

  return null
}

/**
 * Selecciona una ilustración contextual para bloques CMS (pilares, pasos, portadas)
 * cuando el editor aún no carga fotografía propia en PayloadCMS.
 * Evalúa primero enlace y título principal antes de textos secundarios.
 */
export function resolveContextualMascot(
  textHint?: string | null,
  fallbackIndex = 0,
  secondaryHint?: string | null,
): MascotIllustration {
  const primaryMatch = matchMascotByKeywords(normalizeHint(textHint))
  if (primaryMatch) return primaryMatch

  const secondaryMatch = matchMascotByKeywords(normalizeHint(secondaryHint))
  if (secondaryMatch) return secondaryMatch

  const fallbackOrder: MascotIllustrationKey[] = [
    'mayoreo',
    'menudeo',
    'catalogo',
    'soporte',
    'inspeccion',
    'envios',
    'almacen',
    'cierre',
  ]
  return MASCOT_ILLUSTRATIONS[fallbackOrder[fallbackIndex % fallbackOrder.length]]
}
