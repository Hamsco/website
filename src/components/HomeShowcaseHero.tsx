import Link from 'next/link'
import {
  ArrowRight,
  MessageCircle,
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
  getConditionDefinition,
  getOriginFallbackImage,
  isReferencePalletImage,
  type CatalogOptionItem,
} from '@/lib/format'
import { MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'

interface HomeShowcaseHeroProps {
  title: string
  subtitle: string
  primaryCtaLabel: string
  origins: CatalogOptionItem[]
  leadLot?: LotItem | null
  whatsappNumber: string
  whatsappDefaultMessage: string
}

function shortOriginLabel(label: string, slug: string): string {
  if (slug === 'mixto') return 'Mixto'
  return label.replace(/^Origen\s+/i, '')
}

/**
 * Hero Friendly Industrial Retail:
 * - 1 solo <h1>, 1 solo CTA primario ámbar/WhatsApp arriba del pliegue
 * - Columna derecha: Tarjeta Manifiesto visual con fotografía de tarima + economía real de reventa
 * - Accesos directos por origen hacia /catalogo?origen=... sin perder filtros ni duplicar formularios
 */
export function HomeShowcaseHero({
  title,
  subtitle,
  primaryCtaLabel,
  origins,
  leadLot,
  whatsappNumber,
  whatsappDefaultMessage,
}: HomeShowcaseHeroProps) {
  const heroWaUrl = buildWhatsAppUrlOrNull({
    phone: whatsappNumber,
    defaultMessage: whatsappDefaultMessage,
  })

  const originList = origins.slice(0, 4)

  const photoSrc = leadLot
    ? leadLot.coverImage?.url || getOriginFallbackImage(leadLot.origin.slug)
    : '/images/pallets/pallet-costco.jpg'
  const isRef = isReferencePalletImage(photoSrc)
  const pieces = leadLot
    ? leadLot.estimatedPieces ||
      formatPiecesRange(leadLot.estimatedPiecesMin, leadLot.estimatedPiecesMax)
    : '120–150 pzas'
  const unitCost = leadLot ? formatEstimatedUnitCost(leadLot) : null
  const retailSavings = leadLot ? formatRetailSavings(leadLot) : null
  const conditionDef = leadLot ? getConditionDefinition(leadLot.condition.slug) : null

  const leadQuoteHref = leadLot
    ? `/cotizar?${new URLSearchParams({
        lote: leadLot.title,
        ...(leadLot.sku ? { sku: leadLot.sku } : {}),
        modalidad: leadLot.modality.slug,
        categoria: leadLot.category.slug,
      }).toString()}`
    : '/cotizar'

  return (
    <section
      data-hamsco-cover="true"
      className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden bg-[var(--hamsco-canvas)] border-b border-[var(--hamsco-sand)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 62% 68% at 78% 48%, rgba(252, 212, 120, 0.34) 0%, rgba(250, 248, 245, 0) 72%), radial-gradient(ellipse 46% 52% at 14% 86%, rgba(88, 124, 180, 0.08) 0%, rgba(250, 248, 245, 0) 70%)',
        }}
      />

      <div className="relative z-10 flex-1 flex items-center py-12 sm:py-16">
        <div className="hamsco-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-center">
            {/* Propuesta comercial + 1 CTA primario + salto limpio por origen */}
            <div className="lg:col-span-6 space-y-5">
              <h1 className="!text-[clamp(2.2rem,4.4vw,3.75rem)] !leading-[1.04] !tracking-[-0.03em]">
                {title}
              </h1>

            <p className="text-base text-[var(--hamsco-ink-muted)] max-w-[54ch] leading-relaxed">
              {subtitle}
            </p>

            {/* Un solo CTA primario + un secundario limpio */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              {heroWaUrl ? (
                <a
                  href={heroWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hamsco-btn-whatsapp min-h-[46px]"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  <span>{primaryCtaLabel}</span>
                </a>
              ) : (
                <Link href="/cotizar" className="hamsco-btn-primary min-h-[46px]">
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{primaryCtaLabel || 'Solicitar cotización'}</span>
                </Link>
              )}

              <Link href="/catalogo" className="hamsco-btn-outline min-h-[46px]">
                <span>Explorar catálogo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Accesos rápidos por origen hacia /catalogo sin formularios redundantes */}
            <div className="pt-2 space-y-2">
              <span className="block text-xs font-semibold text-[var(--hamsco-ink-muted)]">
                Filtrar catálogo por origen:
              </span>
              <div className="flex flex-wrap gap-2">
                {originList.map((origin) => (
                  <Link
                    key={origin.slug}
                    href={`/catalogo?origen=${encodeURIComponent(origin.slug)}`}
                    className="hamsco-pill min-h-[44px] text-xs sm:text-sm"
                  >
                    {shortOriginLabel(origin.label, origin.slug)}
                  </Link>
                ))}
              </div>
            </div>

            {/* Escala visual de formatos con mascota HAMSCO (Mayoreo, Menudeo, Institucional) */}
            <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[var(--hamsco-sand)]/80">
              {[
                {
                  slug: 'mayoreo',
                  label: 'Mayoreo',
                  meta: '120–180 pzas',
                  img: MASCOT_ILLUSTRATIONS.mayoreo,
                },
                {
                  slug: 'menudeo',
                  label: 'Menudeo',
                  meta: '30–45 pzas',
                  img: MASCOT_ILLUSTRATIONS.menudeo,
                },
                {
                  slug: 'institucional',
                  label: 'Institucional',
                  meta: 'Volumen + CFDI',
                  img: MASCOT_ILLUSTRATIONS.almacen,
                },
              ].map((format) => (
                <Link
                  key={format.slug}
                  href={`/catalogo?modalidad=${format.slug}`}
                  className="group rounded-xl border border-[var(--hamsco-sand)] bg-white p-2 flex flex-col items-center text-center hover:border-[var(--hamsco-amber-deep)] transition-colors"
                >
                  <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-[var(--hamsco-surface-warm)] mb-1.5">
                    <img
                      src={format.img.url}
                      alt={format.img.alt}
                      width={format.img.width}
                      height={format.img.height}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="font-display text-xs text-[var(--hamsco-ink-strong)] leading-tight">
                    {format.label}
                  </span>
                  <span className="text-[11px] text-[var(--hamsco-ink-muted)] tabular-nums">
                    {format.meta}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Tarjeta Manifiesto visual de lote real (prueba tangible arriba del pliegue) */}
          <div className="lg:col-span-6">
            <div className="hamsco-card-static p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--hamsco-ink-strong)]">
                  Ejemplo de manifiesto · {leadLot?.origin.label || 'Origen Costco'}
                </span>
                <div className="flex items-center gap-2">
                  {leadLot?.sku ? (
                    <span className="tabular-nums font-semibold text-[var(--hamsco-ink-strong)] px-2 py-0.5 rounded bg-[var(--hamsco-canvas)] border border-[#8E827A]/50">
                      {leadLot.sku}
                    </span>
                  ) : null}
                  {isRef ? (
                    <span className="text-xs text-[var(--hamsco-ink-muted)]">Ref.</span>
                  ) : null}
                </div>
              </div>

              <div className="rounded-[12px] overflow-hidden border border-[var(--hamsco-sand)] bg-[var(--hamsco-canvas)] aspect-[16/10]">
                <img
                  src={photoSrc}
                  alt={
                    leadLot?.coverImage?.alt ||
                    'Tarima de liquidación emplayada en Hamsco Store México'
                  }
                  width={800}
                  height={500}
                  className="w-full h-full object-cover"
                />
              </div>

              {leadLot ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="!text-lg sm:!text-xl leading-snug">{leadLot.title}</h2>
                    <span className="font-display text-base sm:text-lg text-[var(--hamsco-ink-strong)] tabular-nums">
                      {formatLotPrice(leadLot)}
                    </span>
                  </div>

                  {/* Ficha técnica tipo manifiesto industrial */}
                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-[var(--hamsco-canvas)] border border-[var(--hamsco-sand)] text-xs">
                    <div>
                      <dt className="text-[var(--hamsco-ink-muted)]">Condición</dt>
                      <dd
                        className="font-semibold text-[var(--hamsco-ink-strong)] mt-0.5 inline-flex items-center gap-1"
                        title={conditionDef || undefined}
                      >
                        <ShieldCheck
                          className="w-3.5 h-3.5 text-[var(--hamsco-blue-slate-text)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{leadLot.condition.label}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--hamsco-ink-muted)]">Volumen / unidad</dt>
                      <dd className="font-semibold text-[var(--hamsco-ink-strong)] tabular-nums mt-0.5">
                        {pieces}
                        {unitCost ? ` · ${unitCost}` : ''}
                      </dd>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <dt className="text-[var(--hamsco-ink-muted)]">Valor retail aprox.</dt>
                      <dd className="font-semibold text-[var(--hamsco-blue-slate-text)] tabular-nums mt-0.5">
                        {leadLot.retailValueEstimate
                          ? `${formatMxn(leadLot.retailValueEstimate)} MXN`
                          : 'Consultar'}
                        {retailSavings ? ` (${retailSavings})` : ''}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                    <Link
                      href={`/catalogo/${leadLot.slug}`}
                      className="hamsco-link text-sm py-2"
                    >
                      <span>Ver ficha técnica</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={leadQuoteHref}
                      className="hamsco-btn-slate min-h-[44px] !py-2 !px-4 text-xs sm:text-sm"
                    >
                      <span>Cotizar este lote</span>
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  )
}
