export type CatalogOptionGroup =
  | 'origin'
  | 'modality'
  | 'condition'
  | 'availability'
  | 'buyer-type'
  | 'faq-topic'
  | 'budget-range'
  | 'quote-status'
  | 'social-platform'

export type CatalogBadgeTone = 'neutral' | 'amber' | 'amber-deep' | 'slate' | 'muted'

export interface CatalogOptionItem {
  id: string | number
  group: CatalogOptionGroup
  slug: string
  label: string
  badgeTone: CatalogBadgeTone
  description?: string | null
  active: boolean
  sortOrder: number
}

const mxnFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
})

export function formatMxn(amount: number): string {
  return mxnFormatter.format(amount)
}

export function formatPriceRange(min: number, max?: number | null): string {
  if (max && max > min) {
    return `${formatMxn(min)} – ${formatMxn(max)} MXN`
  }
  return `Desde ${formatMxn(min)} MXN`
}

export function formatLotPrice(lot: {
  pricingMode?: 'unico' | 'rango'
  price?: number | null
  priceMin: number
  priceMax?: number | null
}): string {
  if (lot.pricingMode === 'unico' && typeof lot.price === 'number') {
    return `${formatMxn(lot.price)} MXN`
  }
  return formatPriceRange(lot.priceMin, lot.priceMax)
}

export function formatPiecesRange(min?: number | null, max?: number | null): string | null {
  if (!min && !max) return null
  if (min && max && max > min) return `${min} – ${max} piezas aprox.`
  if (min) return `${min}+ piezas aprox.`
  return `${max} piezas aprox.`
}

function parsePiecesBounds(lot: {
  estimatedPieces?: string | null
  estimatedPiecesMin?: number | null
  estimatedPiecesMax?: number | null
}): { min: number; max: number } | null {
  if (lot.estimatedPiecesMin && lot.estimatedPiecesMin > 0) {
    return {
      min: lot.estimatedPiecesMin,
      max:
        lot.estimatedPiecesMax && lot.estimatedPiecesMax >= lot.estimatedPiecesMin
          ? lot.estimatedPiecesMax
          : lot.estimatedPiecesMin,
    }
  }
  if (!lot.estimatedPieces) return null
  const nums = lot.estimatedPieces
    .replace(/,/g, '')
    .match(/\d+/g)
    ?.map((n) => Number(n))
    .filter((n) => Number.isFinite(n) && n > 0)
  if (!nums || nums.length === 0) return null
  const min = nums[0]
  const max = nums.length > 1 && nums[1] >= min ? nums[1] : min
  return { min, max }
}

/**
 * Calcula costo estimado por pieza (rango honesto mín–máx en lotes de rango) para evaluación rápida de margen.
 */
export function formatEstimatedUnitCost(lot: {
  pricingMode?: 'unico' | 'rango'
  price?: number | null
  priceMin: number
  priceMax?: number | null
  estimatedPieces?: string | null
  estimatedPiecesMin?: number | null
  estimatedPiecesMax?: number | null
}): string | null {
  const pieces = parsePiecesBounds(lot)
  if (!pieces) return null

  const lowPrice =
    lot.pricingMode === 'unico' && typeof lot.price === 'number' && lot.price > 0
      ? lot.price
      : lot.priceMin
  if (!lowPrice || lowPrice <= 0) return null

  const highPrice =
    lot.pricingMode === 'rango' && lot.priceMax && lot.priceMax > lowPrice
      ? lot.priceMax
      : lowPrice

  const minUnit = Math.round(lowPrice / pieces.max)
  const maxUnit = Math.round(highPrice / pieces.min)

  if (!Number.isFinite(minUnit) || minUnit <= 0) return null
  if (Number.isFinite(maxUnit) && maxUnit > minUnit) {
    return `~${formatMxn(minUnit)}–${formatMxn(maxUnit)} / pza`
  }
  return `~${formatMxn(minUnit)} / pza`
}

/**
 * Calcula ahorro aproximado frente al valor retail estimado.
 */
export function formatRetailSavings(lot: {
  pricingMode?: 'unico' | 'rango'
  price?: number | null
  priceMin: number
  priceMax?: number | null
  retailValueEstimate?: number | null
}): string | null {
  const retail = lot.retailValueEstimate
  if (!retail || retail <= 0) return null

  const lowPrice =
    lot.pricingMode === 'unico' && typeof lot.price === 'number' && lot.price > 0
      ? lot.price
      : lot.priceMin
  if (!lowPrice || lowPrice <= 0 || lowPrice >= retail) return null

  const highPrice =
    lot.pricingMode === 'rango' && lot.priceMax && lot.priceMax > lowPrice && lot.priceMax < retail
      ? lot.priceMax
      : null

  const maxPct = Math.round(((retail - lowPrice) / retail) * 100)
  if (highPrice) {
    const minPct = Math.round(((retail - highPrice) / retail) * 100)
    if (minPct > 0 && maxPct > minPct) {
      return `${minPct}–${maxPct}% bajo retail`
    }
  }
  return maxPct > 0 ? `~${maxPct}% bajo retail` : null
}

/**
 * Definición clara y breve para términos técnicos de condición de liquidación.
 */
export function getConditionDefinition(slug?: string | null): string | null {
  switch (slug) {
    case 'nuevo-saldo':
      return 'Excedente de inventario sin uso previo.'
    case 'devolucion-revisada':
      return 'Retornos de tienda inspeccionados antes de venta.'
    case 'empaque-danado':
      return 'Producto nuevo con caja externa maltratada.'
    case 'mixto-ab':
    case 'mixto-grado-ab':
      return 'Mezcla de piezas nuevas y artículos con detalle estético menor.'
    default:
      return null
  }
}

export function isReferencePalletImage(url?: string | null): boolean {
  if (!url) return true
  return url.startsWith('/images/pallets/')
}

export function getOriginFallbackImage(originSlug?: string): string {
  switch (originSlug) {
    case 'costco':
      return '/images/pallets/pallet-costco.jpg'
    case 'amazon':
      return '/images/pallets/pallet-amazon.jpg'
    case 'walmart':
      return '/images/pallets/pallet-walmart.jpg'
    case 'mixto':
    default:
      return '/images/pallets/pallet-mixto.jpg'
  }
}

export function getBadgeToneClasses(tone?: CatalogBadgeTone | null): string {
  switch (tone) {
    case 'amber':
      return 'bg-[var(--hamsco-amber-soft)] text-[var(--hamsco-ink-strong)]'
    case 'amber-deep':
      return 'bg-[var(--hamsco-amber-deep)] text-white'
    case 'slate':
      return 'bg-[var(--hamsco-blue-slate-text)] text-white'
    case 'muted':
      return 'bg-[var(--hamsco-ink-muted)] text-white'
    case 'neutral':
    default:
      return 'bg-white text-[var(--hamsco-ink-strong)] border border-[var(--hamsco-sand)]'
  }
}
