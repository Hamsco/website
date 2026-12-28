export interface WhatsAppContext {
  phone?: string | null
  defaultMessage?: string | null
  lotTitle?: string
  sku?: string | null
  origin?: string
  category?: string
  budget?: string
  postalCode?: string
  requiresInvoice?: boolean
  customMessage?: string | null
}

const FALLBACK_PHONE = '5215500000000'

const PLACEHOLDER_ADDRESSES = new Set([
  'almacén y piso de venta méxico · visitas con cita previa',
  'almacen y piso de venta mexico · visitas con cita previa',
])

const PLACEHOLDER_HOURS = new Set([
  'lunes a viernes 9:00 – 18:30 h · sábados 9:00 – 14:00 h',
  'lunes a viernes 9:00 - 18:30 h · sabados 9:00 - 14:00 h',
])

/**
 * Detecta si el número de WhatsApp es real y está configurado (descarta placeholders como 5215500000000).
 */
export function isConfiguredWhatsAppNumber(phone?: string | null): boolean {
  if (!phone) return false
  const digits = phone.replace(/[^\d]/g, '')
  if (digits.length < 10 || digits.length > 15) return false
  if (digits === FALLBACK_PHONE) return false
  if (/0{6,}/.test(digits)) return false
  if (/^(\d)\1+$/.test(digits)) return false
  return true
}

export function isConfiguredPhoneDisplay(phone?: string | null): boolean {
  if (!phone) return false
  const digits = phone.replace(/[^\d]/g, '')
  if (digits.length < 10) return false
  if (/0{6,}/.test(digits)) return false
  return true
}

export function isConfiguredSocialUrl(url?: string | null): boolean {
  if (!url) return false
  const trimmed = url.trim()
  if (!trimmed || trimmed === '#') return false
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false
    const cleanPath = parsed.pathname.replace(/\/+$/, '')
    return cleanPath.length > 0
  } catch {
    return false
  }
}

export function isConfiguredAddress(address?: string | null): boolean {
  if (!address) return false
  const normalized = address.trim().toLowerCase()
  return normalized.length > 0 && !PLACEHOLDER_ADDRESSES.has(normalized)
}

export function isConfiguredHours(hours?: string | null): boolean {
  if (!hours) return false
  const normalized = hours.trim().toLowerCase()
  return normalized.length > 0 && !PLACEHOLDER_HOURS.has(normalized)
}

function buildMessageParts(ctx: WhatsAppContext): string {
  if (ctx.customMessage && ctx.customMessage.trim().length > 0) {
    return ctx.customMessage.trim()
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

  if (ctx.requiresInvoice) {
    parts.push('Requiero factura fiscal (CFDI).')
  }

  return parts.join(' ')
}

/**
 * Devuelve URL de WhatsApp solo cuando existe un número comercial real configurado.
 */
export function buildWhatsAppUrlOrNull(ctx: WhatsAppContext = {}): string | null {
  if (!isConfiguredWhatsAppNumber(ctx.phone)) return null
  const cleanPhone = ctx.phone!.replace(/[^\d]/g, '')
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(buildMessageParts(ctx))}`
}

export function buildWhatsAppUrl(ctx: WhatsAppContext = {}): string {
  const realUrl = buildWhatsAppUrlOrNull(ctx)
  if (realUrl) return realUrl
  const cleanPhone = (ctx.phone || FALLBACK_PHONE).replace(/[^\d]/g, '') || FALLBACK_PHONE
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(buildMessageParts(ctx))}`
}
