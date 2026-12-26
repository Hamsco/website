import Link from 'next/link'
import { ArrowRight, Boxes, MessageCircle, PackageCheck, ShieldCheck } from 'lucide-react'
import React from 'react'

import type { LotItem } from '@/lib/fallback-data'
import {
  formatLotPrice,
  formatMxn,
  formatPiecesRange,
  getBadgeToneClasses,
} from '@/lib/format'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

interface LotCardProps {
  lot: LotItem
  whatsappNumber: string
}

export function LotCard({ lot, whatsappNumber }: LotCardProps) {
  const pieces = lot.estimatedPieces || formatPiecesRange(lot.estimatedPiecesMin, lot.estimatedPiecesMax)
  const waUrl = buildWhatsAppUrl({
    phone: whatsappNumber,
    lotTitle: lot.title,
    sku: lot.sku,
    origin: lot.origin.label,
    customMessage: lot.whatsappCustomMessage,
  })

  return (
    <article className="hamsco-card flex flex-col overflow-hidden h-full">
      <div className="relative aspect-[4/3] w-full bg-[var(--hamsco-surface-warm)] border-b border-[var(--hamsco-sand)] overflow-hidden">
        {lot.coverImage ? (
          <img
            src={lot.coverImage.url}
            alt={lot.coverImage.alt}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FFFDF9] to-[#FCD478]/25">
            <div className="w-14 h-14 rounded-2xl bg-[var(--hamsco-amber-soft)] flex items-center justify-center mb-3 text-[var(--hamsco-amber-deep)]">
              <Boxes className="w-7 h-7" aria-hidden="true" />
            </div>
            <span className="text-xs font-display uppercase tracking-wider text-[var(--hamsco-amber-deep)]">
              {lot.origin.label}
            </span>
            <p className="text-xs text-[var(--hamsco-ink-muted)] mt-1 max-w-[220px]">
              Solicita fotos y video real del pallet disponible por WhatsApp
            </p>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="hamsco-badge">{lot.category.name}</span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-[var(--hamsco-ink-strong)] border border-[var(--hamsco-sand)]">
            {lot.origin.label}
          </span>
        </div>

        <span
          className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-display ${getBadgeToneClasses(lot.availability.badgeTone)}`}
        >
          {lot.availability.label}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--hamsco-ink-muted)] mb-2">
          <span>{lot.modality.label}</span>
          {lot.sku ? <span className="tabular-nums font-medium">{lot.sku}</span> : null}
        </div>

        <h3 className="text-lg leading-snug mb-2">
          <Link
            href={`/catalogo/${lot.slug}`}
            className="hover:text-[var(--hamsco-amber-deep)] transition-colors"
          >
            {lot.title}
          </Link>
        </h3>

        <p className="text-sm text-[var(--hamsco-ink-muted)] line-clamp-3 mb-4">
          {lot.shortDescription}
        </p>

        <div className="grid grid-cols-2 gap-2.5 py-3 px-3.5 rounded-lg bg-[var(--hamsco-surface-warm)] border border-[var(--hamsco-sand)]/70 mb-4 text-xs">
          <div>
            <span className="block text-[var(--hamsco-ink-muted)]">Condición</span>
            <span className="font-semibold text-[var(--hamsco-ink-strong)] inline-flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--hamsco-blue-slate)] shrink-0" />
              {lot.condition.label}
            </span>
          </div>
          <div>
            <span className="block text-[var(--hamsco-ink-muted)]">Volumen</span>
            <span className="font-semibold text-[var(--hamsco-ink-strong)] tabular-nums inline-flex items-center gap-1 mt-0.5">
              <PackageCheck className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)] shrink-0" />
              {pieces || 'Consultar piezas'}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-2 border-t border-[var(--hamsco-sand)]/60">
          <div className="mb-3">
            <span className="block text-xs text-[var(--hamsco-ink-muted)]">Precio de referencia</span>
            <p className="font-display text-lg text-[var(--hamsco-ink-strong)] tabular-nums">
              {formatLotPrice(lot)}
            </p>
            {lot.retailValueEstimate ? (
              <p className="text-xs text-[var(--hamsco-blue-slate)] font-semibold tabular-nums">
                Valor retail aprox.: {formatMxn(lot.retailValueEstimate)} MXN
              </p>
            ) : null}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hamsco-btn-whatsapp flex-1 !py-2.5 !px-3.5 text-xs sm:text-sm"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Cotizar WhatsApp</span>
            </a>
            <Link
              href={`/catalogo/${lot.slug}`}
              className="hamsco-link justify-center px-3 py-2.5 rounded-lg border border-[var(--hamsco-sand)] text-xs sm:text-sm hover:border-[var(--hamsco-blue-slate)]"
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
