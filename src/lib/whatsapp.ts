export interface WhatsAppContext {
  phone?: string | null
  defaultMessage?: string | null
  lotTitle?: string
  sku?: string | null
  origin?: string
  category?: string
  budget?: string
  postalCode?: string
  customMessage?: string | null
}

const FALLBACK_PHONE = '5215500000000'

export function buildWhatsAppUrl(ctx: WhatsAppContext = {}): string {
  const cleanPhone = (ctx.phone || FALLBACK_PHONE).replace(/[^\d]/g, '') || FALLBACK_PHONE

  if (ctx.customMessage && ctx.customMessage.trim().length > 0) {
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(ctx.customMessage.trim())}`
  }

  const parts: string[] = []

  if (ctx.lotTitle) {
    const skuPart = ctx.sku ? ` (${ctx.sku})` : ''
    const originPart = ctx.origin ? ` — ${ctx.origin}` : ''
    parts.push(`Hola Hamsco, quiero cotizar el lote: ${ctx.lotTitle}${skuPart}${originPart}.`)
  } else if (ctx.category) {
    parts.push(`Hola Hamsco, busco información sobre lotes de la categoría ${ctx.category}.`)
  } else {
    parts.push(
      ctx.defaultMessage?.trim() || 'Hola Hamsco, quiero cotizar pallets y lotes disponibles.',
    )
  }

  if (ctx.budget) {
    parts.push(`Presupuesto aproximado: ${ctx.budget}.`)
  }

  if (ctx.postalCode) {
    parts.push(`Código postal de entrega: ${ctx.postalCode}.`)
  }

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(parts.join(' '))}`
}
