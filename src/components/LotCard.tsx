import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  MessageCircle,
  Package,
  PackageCheck,
  Send,
  ShieldCheck,
} from 'lucide-react'
import React from 'react'

import type { LotItem } from '@/lib/fallback-data'
import {
  formatEstimatedUnitCost,
  formatLotPrice,
  formatMxn,
  formatPiecesRange,
  formatRetailSavings,
  getBadgeToneClasses,
  getConditionDefinition,
  getOriginFallbackImage,
  isReferencePalletImage,
} from '@/lib/format'
import { getModalityIllustration } from '@/lib/mascot-illustrations'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'

interface LotCardProps {
  lot: LotItem
  whatsappNumber: string
  priority?: boolean
}

/**
 * Tarjeta comercial enfocada en 5 señales de evaluación rápida:
 * 1. Origen + SKU + formato honesto (evita foto de tarima industrial en cajas menudeo)
 * 2. Título + resumen breve
 * 3. Condición declarada (tooltip con glosario) + volumen y costo estimado por pieza
 * 4. Precio de referencia + valor retail / ahorro %
 * 5. Cotización con parámetros completos (lote, SKU, modalidad, categoría) + Ver ficha
 */
export function LotCard({ lot, whatsappNumber, priority = false }: LotCardProps) {
  const pieces =
    lot.estimatedPieces || formatPiecesRange(lot.estimatedPiecesMin, lot.estimatedPiecesMax)
  const unitCost = formatEstimatedUnitCost(lot)
  const retailSavings = formatRetailSavings(lot)
  const conditionDef = getConditionDefinition(lot.condition.slug)

  const waUrl = buildWhatsAppUrlOrNull({
    phone: whatsappNumber,
    lotTitle: lot.title,
    sku: lot.sku,
    origin: lot.origin.label,
    customMessage: lot.whatsappCustomMessage,
  })

  const photoSrc = lot.coverImage?.url || getOriginFallbackImage(lot.origin.slug)
  const isReferencePhoto = isReferencePalletImage(photoSrc)
  const photoAlt =
    lot.coverImage?.alt || `${lot.title} — ${lot.origin.label} en Hamsco Store México`

  /* En fallback sin foto real de CMS, distingue visualmente Menudeo (caja) e Institucional de pallets Mayoreo */
  const useFormatManifestHeader =
    isReferencePhoto &&
    (lot.modality.slug === 'menudeo' || lot.modality.slug === 'institucional')

  const showAvailabilityBadge = lot.availability.slug !== 'disponible'
  const quoteParams = new URLSearchParams({
    lote: lot.title,
    ...(lot.sku ? { sku: lot.sku } : {}),
    modalidad: lot.modality.slug,
    categoria: lot.category.slug,
  })
  const quoteHref = `/cotizar?${quoteParams.toString()}`

  return (
    <article className="hamsco-card p-3.5 flex flex-col h-full">
      <Link
        href={`/catalogo/${lot.slug}`}
        className="block rounded-[12px] overflow-hidden border border-[var(--hamsco-sand)] bg-[var(--hamsco-canvas)] aspect-[4/3]"
      >
        {useFormatManifestHeader ? (
          (() => {
            const mascot = getModalityIllustration(lot.modality.slug)
            const isInstitutional = lot.modality.slug === 'institucional'
            return (
              <div className="relative w-full h-full bg-[var(--hamsco-surface-warm)]">
                <img
                  src={mascot.url}
                  alt={`${lot.title} — ${mascot.alt}`}
                  width={mascot.width}
                  height={mascot.height}
                  loading={priority ? 'eager' : 'lazy'}
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                />
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm ${
                      isInstitutional
                        ? 'bg-[#162044] text-white'
                        : 'bg-[var(--hamsco-amber-soft)] text-[var(--hamsco-ink-strong)] border border-[var(--hamsco-amber)]/50'
                    }`}
                  >
                    {isInstitutional ? (
                      <>
                        <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Institucional · CFDI</span>
                      </>
                    ) : (
                      <>
                        <Package className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Caja Menudeo</span>
                      </>
                    )}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-[var(--hamsco-ink-muted)] border border-[var(--hamsco-sand)]">
                    Ilustración
                  </span>
                </div>
              </div>
            )
          })()
        ) : (
          <img
            src={photoSrc}
            alt={photoAlt}
            width={800}
            height={600}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          />
        )}
      </Link>

      <div className="px-1.5 pt-3.5 pb-1 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <span className="hamsco-badge">{lot.category.name}</span>
          {isReferencePhoto && !useFormatManifestHeader ? (
            <span
              className="text-xs text-[var(--hamsco-ink-muted)]"
              title="Imagen de referencia; consulta existencias vigentes al cotizar"
            >
              Ref.
            </span>
          ) : null}
          {showAvailabilityBadge ? (
            <span
              className={`ml-auto px-2.5 py-0.5 rounded-full text-xs font-semibold ${getBadgeToneClasses(lot.availability.badgeTone)}`}
            >
              {lot.availability.label}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--hamsco-ink-muted)] mb-1">
          <span>
            {lot.origin.label} · {lot.modality.label}
          </span>
          {lot.sku ? (
            <span className="tabular-nums font-semibold text-[var(--hamsco-ink-strong)]">
              {lot.sku}
            </span>
          ) : null}
        </div>

        <h3 className="text-lg leading-snug mb-1.5">
          <Link
            href={`/catalogo/${lot.slug}`}
            className="hover:text-[var(--hamsco-amber-deep)] transition-colors"
          >
            {lot.title}
          </Link>
        </h3>

        <p className="text-sm text-[var(--hamsco-ink-muted)] line-clamp-2 mb-3.5">
          {lot.shortDescription}
        </p>

        <div className="grid grid-cols-2 gap-2.5 py-2.5 px-3 rounded-xl bg-[var(--hamsco-canvas)] border border-[var(--hamsco-sand)] mb-4 text-xs">
          <div>
            <span className="block text-[var(--hamsco-ink-muted)]">Condición</span>
            <span
              className="font-semibold text-[var(--hamsco-ink-strong)] inline-flex items-center gap-1 mt-0.5"
              title={conditionDef || undefined}
            >
              <ShieldCheck
                className="w-3.5 h-3.5 text-[var(--hamsco-blue-slate-text)] shrink-0"
                aria-hidden="true"
              />
              <span>{lot.condition.label}</span>
            </span>
          </div>
          <div>
            <span className="block text-[var(--hamsco-ink-muted)]">Volumen y costo</span>
            <span className="font-semibold text-[var(--hamsco-ink-strong)] tabular-nums inline-flex items-center gap-1 mt-0.5">
              <PackageCheck
                className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)] shrink-0"
                aria-hidden="true"
              />
              <span>{pieces || 'Consultar piezas'}</span>
            </span>
            {unitCost ? (
              <span className="block text-xs font-semibold text-[var(--hamsco-ink-strong)] tabular-nums mt-0.5">
                {unitCost}
              </span>
            ) : null}
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-[var(--hamsco-sand)]/70">
          <div className="mb-3 space-y-0.5">
            <span className="block text-xs text-[var(--hamsco-ink-muted)]">
              Precio de referencia
            </span>
            <p className="font-display text-lg text-[var(--hamsco-ink-strong)] tabular-nums">
              {formatLotPrice(lot)}
            </p>
            {lot.retailValueEstimate ? (
              <p className="text-xs text-[var(--hamsco-blue-slate-text)] font-semibold tabular-nums">
                Retail aprox.: {formatMxn(lot.retailValueEstimate)} MXN
                {retailSavings ? ` (${retailSavings})` : ''}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hamsco-btn-whatsapp flex-1 !py-2.5 !px-3.5 text-xs sm:text-sm min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Cotizar WhatsApp</span>
              </a>
            ) : (
              <Link
                href={quoteHref}
                className="hamsco-btn-outline flex-1 !py-2.5 !px-3.5 text-xs sm:text-sm min-h-[44px]"
              >
                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Cotizar lote</span>
              </Link>
            )}
            <Link
              href={`/catalogo/${lot.slug}`}
              className="hamsco-link justify-center px-3 py-2.5 min-h-[44px] rounded-[var(--radius-sm)] border border-[#8E827A] bg-white text-xs sm:text-sm hover:border-[var(--hamsco-blue-slate-text)]"
            >
              <span>Ver ficha</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
