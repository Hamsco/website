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

export function getBadgeToneClasses(tone?: CatalogBadgeTone | null): string {
  switch (tone) {
    case 'amber':
      return 'bg-[var(--hamsco-amber-soft)] text-[var(--hamsco-ink-strong)]'
    case 'amber-deep':
      return 'bg-[var(--hamsco-amber-deep)] text-white'
    case 'slate':
      return 'bg-[var(--hamsco-blue-slate)] text-white'
    case 'muted':
      return 'bg-[var(--hamsco-ink-muted)] text-white'
    case 'neutral':
    default:
      return 'bg-white text-[var(--hamsco-ink-strong)] border border-[var(--hamsco-sand)]'
  }
}
