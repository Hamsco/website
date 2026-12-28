import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import React from 'react'

import { LotCard } from '@/components/LotCard'
import { QuoteForm } from '@/components/QuoteForm'
import { RichText } from '@/components/RichText'
import {
  formatLotPrice,
  formatMxn,
  formatPiecesRange,
  getBadgeToneClasses,
  getOriginFallbackImage,
  isReferencePalletImage,
} from '@/lib/format'
import { getModalityIllustration, MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import {
  getCatalogOptions,
  getCategories,
  getLotBySlug,
  getLots,
  getSiteSettings,
} from '@/lib/payload'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const lot = await getLotBySlug(slug)
  if (!lot) return { title: 'Lote no encontrado' }
  const ogImage = lot.meta?.image?.url || lot.coverImage?.url
  return {
    title: lot.meta?.title || lot.title,
    description: lot.meta?.description || lot.shortDescription,
    ...(ogImage ? { openGraph: { images: [{ url: ogImage }] } } : {}),
  }
}

export default async function LotDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [lot, settings, categories, allLots, modalities, budgetRanges] = await Promise.all([
    getLotBySlug(slug),
    getSiteSettings(),
    getCategories(),
    getLots({ limit: 8 }),
    getCatalogOptions('modality'),
    getCatalogOptions('budget-range'),
  ])

  if (!lot) {
    notFound()
  }

  const pieces = lot.estimatedPieces || formatPiecesRange(lot.estimatedPiecesMin, lot.estimatedPiecesMax)
  const waUrl = buildWhatsAppUrl({
    phone: settings.whatsappNumber,
    lotTitle: lot.title,
    sku: lot.sku,
    origin: lot.origin.label,
    customMessage: lot.whatsappCustomMessage,
  })

  const relatedLots = allLots.filter((item) => item.slug !== lot.slug).slice(0, 3)
  const rawCoverSrc = lot.coverImage?.url || getOriginFallbackImage(lot.origin.slug)
  const useMascotCover =
    isReferencePalletImage(rawCoverSrc) &&
    (lot.modality.slug === 'menudeo' || lot.modality.slug === 'institucional')
  const coverMascot = useMascotCover ? getModalityIllustration(lot.modality.slug) : null
  const finalCoverSrc = coverMascot ? coverMascot.url : rawCoverSrc
  const finalCoverAlt = coverMascot
    ? `${lot.title} — ${coverMascot.alt}`
    : lot.coverImage?.alt || `${lot.title} — ${lot.origin.label}`

  return (
    <>
      <section className="hamsco-section hamsco-section-warm border-b border-[var(--hamsco-sand)]">
        <div className="hamsco-container">
          <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[var(--hamsco-ink-muted)] mb-6">
            <Link href="/catalogo" className="hamsco-link text-xs sm:text-sm">
              <ArrowLeft className="w-4 h-4" />
              <span>Catálogo</span>
            </Link>
            {lot.category.breadcrumbs && lot.category.breadcrumbs.length > 0 ? (
              lot.category.breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb.url}-${idx}`}>
                  <span aria-hidden="true">/</span>
                  <Link href={`/catalogo?categoria=${lot.category.slug}`} className="hover:underline">
                    {crumb.label}
                  </Link>
                </React.Fragment>
              ))
            ) : (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/catalogo?categoria=${lot.category.slug}`} className="hover:underline">
                  {lot.category.name}
                </Link>
              </>
            )}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Galería */}
            <div className="lg:col-span-6 space-y-4">
              <div className="hamsco-card-static p-3 bg-white">
                <div className="rounded-[12px] overflow-hidden border border-[var(--hamsco-sand)]/80 aspect-[4/3] bg-[var(--hamsco-surface-warm)]">
                  <img
                    src={finalCoverSrc}
                    alt={finalCoverAlt}
                    width={960}
                    height={720}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {lot.gallery.length > 0 ? (
                <div className="grid grid-cols-3 gap-3">
                  {lot.gallery.map((g, idx) => (
                    <figure key={`${g.image.url}-${idx}`} className="hamsco-card overflow-hidden m-0">
                      <img
                        src={g.image.url}
                        alt={g.image.alt}
                        className="w-full aspect-square object-cover"
                      />
                    </figure>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Ficha comercial */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="hamsco-badge">{lot.category.name}</span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white border border-[var(--hamsco-sand)] text-[var(--hamsco-ink-strong)]">
                  {lot.origin.label}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-display ${getBadgeToneClasses(lot.availability.badgeTone)}`}
                >
                  {lot.availability.label}
                </span>
              </div>

              <div>
                {lot.sku ? (
                  <p className="text-xs font-semibold text-[var(--hamsco-ink-muted)] tabular-nums mb-1">
                    SKU: {lot.sku} · {lot.modality.label}
                  </p>
                ) : null}
                <h1>{lot.title}</h1>
              </div>

              <p className="text-base text-[var(--hamsco-ink)] leading-relaxed">
                {lot.shortDescription}
              </p>

              <div className="hamsco-card p-5 bg-white space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">
                      Inversión de referencia
                    </span>
                    <p className="font-display text-2xl sm:text-3xl text-[var(--hamsco-ink-strong)] tabular-nums">
                      {formatLotPrice(lot)}
                    </p>
                  </div>
                  {lot.retailValueEstimate ? (
                    <div className="text-left sm:text-right">
                      <span className="block text-xs text-[var(--hamsco-ink-muted)]">
                        Valor retail estimado
                      </span>
                      <p className="font-display text-lg text-[var(--hamsco-blue-slate)] tabular-nums">
                        {formatMxn(lot.retailValueEstimate)} MXN
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--hamsco-sand)]/70 text-sm">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--hamsco-blue-slate)] shrink-0" />
                    <span>
                      <strong>Condición:</strong> {lot.condition.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <PackageCheck className="w-4 h-4 text-[var(--hamsco-amber-deep)] shrink-0" />
                    <span>
                      <strong>Volumen:</strong> {pieces || 'Según tarima'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hamsco-btn-whatsapp flex-1"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Pedir fotos y cotizar por WhatsApp</span>
                  </a>
                  <a href="#cotizar-lote" className="hamsco-btn-outline">
                    <span>Cotizar envío por CP</span>
                  </a>
                </div>
              </div>

              {lot.highlights.length > 0 ? (
                <div className="space-y-2.5">
                  <h2 className="text-xl">Qué destaca de este lote</h2>
                  <ul className="space-y-2">
                    {lot.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base">
                        <CheckCircle2 className="w-4 h-4 mt-1 text-[var(--hamsco-amber-deep)] shrink-0" />
                        <span>{h.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {lot.description ? (
                <div className="pt-2">
                  <RichText content={lot.description} />
                </div>
              ) : null}

              {lot.purchaseConditions ? (
                <div className="rounded-[var(--radius-md)] border border-[var(--hamsco-amber-deep)]/35 bg-[var(--hamsco-amber-soft)]/25 p-4 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-[var(--hamsco-amber-deep)] shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-display text-[var(--hamsco-ink-strong)] mb-1">
                      Transparencia y condiciones de compra
                    </p>
                    <p className="text-[var(--hamsco-ink)]">{lot.purchaseConditions}</p>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center gap-2 text-xs text-[var(--hamsco-ink-muted)]">
                <Truck className="w-4 h-4 text-[var(--hamsco-blue-slate)] shrink-0" />
                <span>Envíos consolidados a todo México y recolección programada en almacén.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cotizador específico para este lote */}
      <section id="cotizar-lote" className="hamsco-section">
        <div className="hamsco-container max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2>Cotiza “{lot.title}” hasta tu CP</h2>
              <p className="text-sm text-[var(--hamsco-ink-muted)]">
                Calculamos flete exacto a tu código postal y confirmamos existencias vigentes.
              </p>
              <div className="hamsco-card-static overflow-hidden aspect-[4/3] bg-[var(--hamsco-surface-warm)]">
                <img
                  src={MASCOT_ILLUSTRATIONS.envios.url}
                  alt={MASCOT_ILLUSTRATIONS.envios.alt}
                  width={MASCOT_ILLUSTRATIONS.envios.width}
                  height={MASCOT_ILLUSTRATIONS.envios.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <QuoteForm
                categories={categories}
                modalities={modalities}
                budgetRanges={budgetRanges}
                whatsappNumber={settings.whatsappNumber}
                defaultLotReference={`${lot.title}${lot.sku ? ` (${lot.sku})` : ''}`}
                defaultCategory={lot.category.name}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Lotes relacionados */}
      {relatedLots.length > 0 ? (
        <section className="hamsco-section hamsco-section-warm border-t border-[var(--hamsco-sand)]">
          <div className="hamsco-container space-y-8">
            <h2>Otros lotes disponibles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedLots.map((item) => (
                <LotCard key={item.id} lot={item} whatsappNumber={settings.whatsappNumber} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
