'use client'

import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Package,
  PackageCheck,
  Send,
  ShieldCheck,
} from 'lucide-react'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { LotItem } from '@/lib/fallback-data'
import {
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

interface FeaturedInventorySliderProps {
  badge?: string | null
  heading: string
  subtitle?: string | null
  lots: LotItem[]
  whatsappNumber: string
  ctaLabel?: string
}

/**
 * Sección Inventario Destacado:
 * - Altura exacta calc(100svh - header) sin invadir el header
 * - Slider horizontal de 3 pallets resumidos y limpios (cero saturación, cero traslapes)
 * - Responde a botones Anterior/Siguiente, indicadores y scroll en eje X
 */
export function FeaturedInventorySlider({
  badge,
  heading,
  subtitle,
  lots,
  whatsappNumber,
  ctaLabel = 'Ver catálogo completo',
}: FeaturedInventorySliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(lots.length > 3)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const dragRef = useRef({ active: false, startX: 0, startScrollLeft: 0 })

  const syncTrackState = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    setCanPrev(el.scrollLeft > 8)
    setCanNext(el.scrollLeft < maxScroll - 8)

    const firstCard = el.querySelector<HTMLElement>('[data-pallet-slide]')
    if (firstCard) {
      const style = window.getComputedStyle(el)
      const gap = parseFloat(style.columnGap || style.gap || '20') || 20
      const step = firstCard.offsetWidth + gap
      if (step > 0) {
        setActiveIndex(Math.round(el.scrollLeft / step))
      }
    }
  }, [])

  useEffect(() => {
    syncTrackState()
    const el = trackRef.current
    if (!el) return
    const ro = new ResizeObserver(syncTrackState)
    ro.observe(el)
    return () => ro.disconnect()
  }, [syncTrackState, lots.length])

  function getSlideStep(): number {
    const el = trackRef.current
    if (!el) return 360
    const firstCard = el.querySelector<HTMLElement>('[data-pallet-slide]')
    if (!firstCard) return el.clientWidth * 0.8
    const style = window.getComputedStyle(el)
    const gap = parseFloat(style.columnGap || style.gap || '20') || 20
    return firstCard.offsetWidth + gap
  }

  function scrollBySlides(delta: number) {
    trackRef.current?.scrollBy({ left: delta * getSlideStep(), behavior: 'smooth' })
  }

  function scrollToSlide(index: number) {
    trackRef.current?.scrollTo({ left: index * getSlideStep(), behavior: 'smooth' })
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    const el = trackRef.current
    if (!el) return
    const horizontalDelta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey && Math.abs(e.deltaY) > 0
          ? e.deltaY
          : 0

    if (horizontalDelta === 0) return

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    const atStart = el.scrollLeft <= 1 && horizontalDelta < 0
    const atEnd = el.scrollLeft >= maxScroll - 1 && horizontalDelta > 0

    if (!atStart && !atEnd) {
      e.preventDefault()
      el.scrollLeft += horizontalDelta
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    if ((e.target as HTMLElement).closest('a, button')) return
    const el = trackRef.current
    if (!el) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    }
    setIsDragging(true)
    el.setPointerCapture(e.pointerId)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active || !trackRef.current) return
    trackRef.current.scrollLeft =
      dragRef.current.startScrollLeft - (e.clientX - dragRef.current.startX)
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setIsDragging(false)
    if (trackRef.current?.hasPointerCapture(e.pointerId)) {
      trackRef.current.releasePointerCapture(e.pointerId)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      scrollBySlides(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      scrollBySlides(-1)
    }
  }

  return (
    <section
      id="inventario-destacado"
      data-hamsco-box-section="true"
      aria-label={heading}
      className="hamsco-home-section-full flex flex-col justify-between bg-[var(--hamsco-canvas)] border-b border-[var(--hamsco-sand)]"
    >
      <div className="hamsco-container flex-1 flex flex-col justify-between py-8 sm:py-9 lg:py-5 min-h-0 gap-4">
        {/* Cabecera + Controles del slider */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 shrink-0">
          <div className="max-w-2xl space-y-1">
            {badge ? <span className="hamsco-badge">{badge}</span> : null}
            <h2 className="!text-[clamp(1.25rem,2.1vw,1.85rem)] !leading-tight">{heading}</h2>
            {subtitle ? (
              <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] line-clamp-1">
                {subtitle}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5" aria-label="Controles del slider de pallets">
              <button
                type="button"
                onClick={() => scrollBySlides(-1)}
                disabled={!canPrev}
                aria-label="Pallet anterior"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--hamsco-control-border)] bg-white text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] hover:bg-[var(--hamsco-amber-soft)]/40 disabled:opacity-35 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollBySlides(1)}
                disabled={!canNext}
                aria-label="Siguiente pallet"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--hamsco-control-border)] bg-white text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] hover:bg-[var(--hamsco-amber-soft)]/40 disabled:opacity-35 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <Link
              href="/catalogo"
              className="hamsco-btn-outline text-xs sm:text-sm min-h-[38px] !py-1.5 !px-3.5"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Slider Horizontal de 3 Pallets con tarjeta resumida y despejada */}
        {lots.length > 0 ? (
          <div className="relative flex-1 flex flex-col justify-center min-h-0 my-2">
            <div
              ref={trackRef}
              tabIndex={0}
              role="region"
              aria-roledescription="carrusel"
              aria-label="Slider horizontal de pallets destacados"
              onScroll={syncTrackState}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
              className={`hamsco-x-slider gap-5 pb-2 pt-1 px-0.5 items-stretch ${
                isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
              }`}
            >
              {lots.map((lot, idx) => {
                const pieces =
                  lot.estimatedPieces ||
                  formatPiecesRange(lot.estimatedPiecesMin, lot.estimatedPiecesMax)
                const retailSavings = formatRetailSavings(lot)
                const conditionDef = getConditionDefinition(lot.condition.slug)
                const photoSrc = lot.coverImage?.url || getOriginFallbackImage(lot.origin.slug)
                const isReferencePhoto = isReferencePalletImage(photoSrc)
                const useFormatHeader =
                  isReferencePhoto &&
                  (lot.modality.slug === 'menudeo' || lot.modality.slug === 'institucional')
                const showAvailabilityBadge = lot.availability.slug !== 'disponible'

                const waUrl = buildWhatsAppUrlOrNull({
                  phone: whatsappNumber,
                  lotTitle: lot.title,
                  sku: lot.sku,
                  origin: lot.origin.label,
                  customMessage: lot.whatsappCustomMessage,
                })

                const quoteHref = `/cotizar?${new URLSearchParams({
                  lote: lot.title,
                  ...(lot.sku ? { sku: lot.sku } : {}),
                  modalidad: lot.modality.slug,
                  categoria: lot.category.slug,
                }).toString()}`

                return (
                  <article
                    key={lot.id}
                    data-pallet-slide
                    className="snap-start shrink-0 w-[84vw] max-w-[340px] sm:w-[62vw] sm:max-w-[380px] md:w-[calc((100%-1.25rem)/2)] md:max-w-none lg:w-[calc((100%-2.5rem)/3)] flex flex-col"
                  >
                    <div className="hamsco-card p-3 flex flex-col flex-1 bg-white">
                      {/* Imagen con badges integrados para evitar saturación vertical */}
                      <Link
                        href={`/catalogo/${lot.slug}`}
                        className="relative block rounded-[10px] overflow-hidden border border-[var(--hamsco-sand)] bg-[var(--hamsco-canvas)] h-[146px] sm:h-[164px] lg:h-[172px] shrink-0"
                      >
                        {useFormatHeader ? (
                          (() => {
                            const mascot = getModalityIllustration(lot.modality.slug)
                            const isInstitutional = lot.modality.slug === 'institucional'
                            return (
                              <>
                                <img
                                  src={mascot.url}
                                  alt={`${lot.title} — ${mascot.alt}`}
                                  width={mascot.width}
                                  height={mascot.height}
                                  loading={idx < 3 ? 'eager' : 'lazy'}
                                  decoding="async"
                                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                                />
                                <span
                                  className={`absolute top-2 left-2 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full shadow-xs ${
                                    isInstitutional
                                      ? 'bg-[#162044] text-white'
                                      : 'bg-[var(--hamsco-amber-soft)] text-[var(--hamsco-ink-strong)]'
                                  }`}
                                >
                                  {isInstitutional ? (
                                    <>
                                      <Building2 className="w-3 h-3" aria-hidden="true" />
                                      <span>Institucional</span>
                                    </>
                                  ) : (
                                    <>
                                      <Package className="w-3 h-3" aria-hidden="true" />
                                      <span>Menudeo</span>
                                    </>
                                  )}
                                </span>
                              </>
                            )
                          })()
                        ) : (
                          <>
                            <img
                              src={photoSrc}
                              alt={lot.coverImage?.alt || `${lot.title} — ${lot.origin.label}`}
                              width={800}
                              height={450}
                              loading={idx < 3 ? 'eager' : 'lazy'}
                              decoding="async"
                              className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                            />
                            <span className="absolute top-2 left-2 hamsco-badge !text-[11px] !py-0.5 !px-2 shadow-xs">
                              {lot.category.name}
                            </span>
                          </>
                        )}

                        {showAvailabilityBadge ? (
                          <span
                            className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-semibold shadow-xs ${getBadgeToneClasses(lot.availability.badgeTone)}`}
                          >
                            {lot.availability.label}
                          </span>
                        ) : null}
                      </Link>

                      {/* Datos resumidos del pallet */}
                      <div className="pt-2.5 px-1 flex flex-col flex-1 gap-2 min-h-0">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--hamsco-ink-muted)]">
                          <span className="truncate font-medium">{lot.origin.label}</span>
                          {lot.sku ? (
                            <span className="tabular-nums font-semibold text-[var(--hamsco-ink-strong)] shrink-0">
                              {lot.sku}
                            </span>
                          ) : null}
                        </div>

                        <h3 className="!text-base leading-snug line-clamp-1">
                          <Link
                            href={`/catalogo/${lot.slug}`}
                            className="hover:text-[var(--hamsco-amber-deep)] transition-colors"
                          >
                            {lot.title}
                          </Link>
                        </h3>

                        {/* 2 señales clave en una sola fila limpia */}
                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--hamsco-canvas)] border border-[var(--hamsco-sand)] text-[11px]">
                          <span
                            className="font-semibold text-[var(--hamsco-ink-strong)] inline-flex items-center gap-1 truncate"
                            title={conditionDef || undefined}
                          >
                            <ShieldCheck
                              className="w-3.5 h-3.5 text-[var(--hamsco-blue-slate-text)] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">{lot.condition.label}</span>
                          </span>
                          <span className="font-semibold text-[var(--hamsco-ink-strong)] tabular-nums inline-flex items-center gap-1 shrink-0">
                            <PackageCheck
                              className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{pieces || 'Consultar'}</span>
                          </span>
                        </div>

                        <div className="mt-auto pt-2 border-t border-[var(--hamsco-sand)]/70 space-y-2">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="font-display text-base text-[var(--hamsco-ink-strong)] tabular-nums">
                              {formatLotPrice(lot)}
                            </p>
                            {lot.retailValueEstimate ? (
                              <p className="text-[11px] text-[var(--hamsco-blue-slate-text)] font-semibold tabular-nums truncate">
                                Retail {formatMxn(lot.retailValueEstimate)}
                                {retailSavings ? ` · ${retailSavings}` : ''}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex gap-2">
                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hamsco-btn-whatsapp flex-1 !py-2 !px-2.5 text-xs min-h-[36px]"
                              >
                                <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>WhatsApp</span>
                              </a>
                            ) : (
                              <Link
                                href={quoteHref}
                                className="hamsco-btn-outline flex-1 !py-2 !px-2.5 text-xs min-h-[36px]"
                              >
                                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>Cotizar</span>
                              </Link>
                            )}
                            <Link
                              href={`/catalogo/${lot.slug}`}
                              className="hamsco-link justify-center px-2.5 py-1.5 min-h-[36px] rounded-[var(--radius-sm)] border border-[#8E827A] bg-white text-xs hover:border-[var(--hamsco-blue-slate-text)]"
                            >
                              <span>Ficha</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Base estética de tarima */}
                    <div className="mx-3 mt-0.5 shrink-0">
                      <div className="hamsco-pallet-plank h-1.5 rounded-b-[2px]" />
                      <div className="grid grid-cols-5 gap-1 px-2">
                        <div className="hamsco-pallet-foot h-2 rounded-b-sm" />
                        <div />
                        <div className="hamsco-pallet-foot h-2 rounded-b-sm" />
                        <div />
                        <div className="hamsco-pallet-foot h-2 rounded-b-sm" />
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="hamsco-card-static p-8 text-center space-y-4 my-auto">
            <h3 className="text-xl">Inventario en actualización</h3>
            <p className="text-sm text-[var(--hamsco-ink-muted)] max-w-md mx-auto">
              Consulta el catálogo general o envíanos tu código postal y presupuesto para recibir
              lotes vigentes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/catalogo" className="hamsco-btn-outline text-sm min-h-[44px]">
                Explorar catálogo
              </Link>
              <Link href="/cotizar" className="hamsco-btn-primary text-sm min-h-[44px]">
                Solicitar cotización
              </Link>
            </div>
          </div>
        )}

        {/* Indicadores limpios sin texto instructivo */}
        {lots.length > 1 ? (
          <div className="flex items-center justify-center gap-1.5 pt-1 shrink-0">
            {lots.map((lot, idx) => (
              <button
                key={lot.id}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Ver pallet ${idx + 1}: ${lot.title}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'w-6 bg-[var(--hamsco-amber-deep)]'
                    : 'w-2 bg-[var(--hamsco-control-border)]/45 hover:bg-[var(--hamsco-amber)]'
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
