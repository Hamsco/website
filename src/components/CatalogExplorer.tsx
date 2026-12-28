'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Package,
  PackageCheck,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type { CategoryItem, LotItem } from '@/lib/fallback-data'
import {
  formatLotPrice,
  formatMxn,
  formatPiecesRange,
  formatRetailSavings,
  getBadgeToneClasses,
  getConditionDefinition,
  getOriginFallbackImage,
  isReferencePalletImage,
  type CatalogOptionItem,
} from '@/lib/format'
import { getModalityIllustration, MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'

interface CatalogExplorerProps {
  lots: LotItem[]
  categories: CategoryItem[]
  origins: CatalogOptionItem[]
  modalities: CatalogOptionItem[]
  conditions: CatalogOptionItem[]
  whatsappNumber: string
  initialOrigin?: string
  initialModality?: string
  initialCategory?: string
  initialCondition?: string
  initialQuery?: string
}

/**
 * Explorador interactivo de Catálogo (100vh sin invadir header):
 * - Filtros sincronizados en URL + slider horizontal de 3 pallets resumidos con base de tarima
 * - Responde a botones Anterior/Siguiente, scroll en eje X, arrastre y teclado
 */
export function CatalogExplorer({
  lots,
  categories,
  origins,
  modalities,
  conditions,
  whatsappNumber,
  initialOrigin = 'todos',
  initialModality = 'todos',
  initialCategory = 'todos',
  initialCondition = 'todos',
  initialQuery = '',
}: CatalogExplorerProps) {
  const router = useRouter()
  const pathname = usePathname()

  const [origin, setOrigin] = useState<string>(initialOrigin)
  const [modality, setModality] = useState<string>(initialModality)
  const [category, setCategory] = useState<string>(initialCategory)
  const [condition, setCondition] = useState<string>(initialCondition)
  const [query, setQuery] = useState(initialQuery)

  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const dragRef = useRef({ active: false, startX: 0, startScrollLeft: 0 })

  const waUrl = buildWhatsAppUrlOrNull({ phone: whatsappNumber })

  useEffect(() => {
    const params = new URLSearchParams()
    if (origin !== 'todos') params.set('origen', origin)
    if (modality !== 'todos') params.set('modalidad', modality)
    if (category !== 'todos') params.set('categoria', category)
    if (condition !== 'todos') params.set('condicion', condition)
    if (query.trim()) params.set('q', query.trim())
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [origin, modality, category, condition, query, pathname, router])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return lots.filter((lot) => {
      if (origin !== 'todos' && lot.origin.slug !== origin) return false
      if (modality !== 'todos' && lot.modality.slug !== modality) return false
      if (category !== 'todos' && lot.category.slug !== category) return false
      if (condition !== 'todos' && lot.condition.slug !== condition) return false
      if (q) {
        const haystack =
          `${lot.title} ${lot.shortDescription} ${lot.sku ?? ''} ${lot.category.name} ${lot.origin.label} ${lot.condition.label}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [lots, origin, modality, category, condition, query])

  const syncTrack = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    setCanPrev(el.scrollLeft > 8)
    setCanNext(el.scrollLeft < maxScroll - 8)
    const firstCard = el.querySelector<HTMLElement>('[data-catalog-slide]')
    if (firstCard) {
      const gap = parseFloat(window.getComputedStyle(el).columnGap || '20') || 20
      const step = firstCard.offsetWidth + gap
      if (step > 0) setActiveIndex(Math.round(el.scrollLeft / step))
    }
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    el.scrollTo({ left: 0, behavior: 'auto' })
    syncTrack()
    const ro = new ResizeObserver(syncTrack)
    ro.observe(el)
    return () => ro.disconnect()
  }, [filtered.length, syncTrack])

  function getStep(): number {
    const el = trackRef.current
    if (!el) return 360
    const firstCard = el.querySelector<HTMLElement>('[data-catalog-slide]')
    if (!firstCard) return el.clientWidth * 0.8
    const gap = parseFloat(window.getComputedStyle(el).columnGap || '20') || 20
    return firstCard.offsetWidth + gap
  }

  function slideBy(dir: number) {
    trackRef.current?.scrollBy({ left: dir * getStep(), behavior: 'smooth' })
  }

  function slideTo(idx: number) {
    trackRef.current?.scrollTo({ left: idx * getStep(), behavior: 'smooth' })
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    const el = trackRef.current
    if (!el) return
    const dx =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey && Math.abs(e.deltaY) > 0
          ? e.deltaY
          : 0
    if (dx === 0) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    if (!((el.scrollLeft <= 1 && dx < 0) || (el.scrollLeft >= maxScroll - 1 && dx > 0))) {
      e.preventDefault()
      el.scrollLeft += dx
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    if ((e.target as HTMLElement).closest('a, button, input, select')) return
    const el = trackRef.current
    if (!el) return
    dragRef.current = { active: true, startX: e.clientX, startScrollLeft: el.scrollLeft }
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

  const hasFilters =
    origin !== 'todos' ||
    modality !== 'todos' ||
    category !== 'todos' ||
    condition !== 'todos' ||
    query.trim() !== ''

  function clearFilters() {
    setOrigin('todos')
    setModality('todos')
    setCategory('todos')
    setCondition('todos')
    setQuery('')
  }

  return (
    <section
      id="catalogo-explorador"
      data-hamsco-box-section="true"
      aria-label="Explorador de pallets disponibles"
      className="hamsco-home-section-full flex flex-col justify-between bg-[var(--hamsco-canvas)] border-b border-[var(--hamsco-sand)]"
    >
      <div className="hamsco-container flex-1 flex flex-col justify-between py-8 sm:py-9 lg:py-5 min-h-0 gap-4">
        {/* Barra de filtros compacta + controles del slider */}
        <div className="hamsco-card-static p-3.5 sm:p-4 bg-white space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--hamsco-ink-strong)]">
              <SlidersHorizontal
                className="w-4 h-4 text-[var(--hamsco-amber-deep)]"
                aria-hidden="true"
              />
              <span className="tabular-nums" aria-live="polite">
                {filtered.length} de {lots.length} lotes
              </span>
              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="hamsco-link text-xs px-2 cursor-pointer"
                >
                  Limpiar filtros
                </button>
              ) : null}
            </div>

            <div className="inline-flex items-center gap-1.5" aria-label="Controles del catálogo">
              <button
                type="button"
                onClick={() => slideBy(-1)}
                disabled={!canPrev}
                aria-label="Pallet anterior"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--hamsco-control-border)] bg-white text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => slideBy(1)}
                disabled={!canNext}
                aria-label="Siguiente pallet"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--hamsco-control-border)] bg-white text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            <div className="relative col-span-2 sm:col-span-1">
              <label htmlFor="catalog-search" className="sr-only">
                Buscar lote o SKU
              </label>
              <Search
                className="w-3.5 h-3.5 text-[var(--hamsco-ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar lote o SKU..."
                className="hamsco-input !py-2 !pl-8 !text-xs sm:!text-sm"
              />
            </div>

            <div>
              <label htmlFor="catalog-origin" className="sr-only">
                Origen
              </label>
              <select
                id="catalog-origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="hamsco-input !py-2 !text-xs sm:!text-sm"
              >
                <option value="todos">Todos los orígenes</option>
                {origins.map((opt) => (
                  <option key={opt.slug} value={opt.slug}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="catalog-condition" className="sr-only">
                Condición
              </label>
              <select
                id="catalog-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="hamsco-input !py-2 !text-xs sm:!text-sm"
              >
                <option value="todos">Todas las condiciones</option>
                {conditions.map((opt) => (
                  <option key={opt.slug} value={opt.slug}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="catalog-modality" className="sr-only">
                Modalidad
              </label>
              <select
                id="catalog-modality"
                value={modality}
                onChange={(e) => setModality(e.target.value)}
                className="hamsco-input !py-2 !text-xs sm:!text-sm"
              >
                <option value="todos">Todas las modalidades</option>
                {modalities.map((opt) => (
                  <option key={opt.slug} value={opt.slug}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="catalog-category" className="sr-only">
                Categoría
              </label>
              <select
                id="catalog-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="hamsco-input !py-2 !text-xs sm:!text-sm"
              >
                <option value="todos">Todas las categorías</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Slider horizontal de 3 pallets filtrados */}
        {filtered.length > 0 ? (
          <div className="relative flex-1 flex flex-col justify-center min-h-0 my-2">
            <div
              ref={trackRef}
              tabIndex={0}
              role="region"
              aria-roledescription="carrusel"
              aria-label="Resultados de pallets filtrados"
              onScroll={syncTrack}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault()
                  slideBy(1)
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault()
                  slideBy(-1)
                }
              }}
              className={`hamsco-x-slider gap-5 pb-2 pt-1 px-0.5 items-stretch ${
                isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
              }`}
            >
              {filtered.map((lot, idx) => {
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

                const lotWaUrl = buildWhatsAppUrlOrNull({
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
                    data-catalog-slide
                    className="snap-start shrink-0 w-[84vw] max-w-[340px] sm:w-[62vw] sm:max-w-[380px] md:w-[calc((100%-1.25rem)/2)] md:max-w-none lg:w-[calc((100%-2.5rem)/3)] flex flex-col"
                  >
                    <div className="hamsco-card p-3 flex flex-col flex-1 bg-white">
                      <Link
                        href={`/catalogo/${lot.slug}`}
                        className="relative block rounded-[10px] overflow-hidden border border-[var(--hamsco-sand)] bg-[var(--hamsco-canvas)] h-[142px] sm:h-[158px] lg:h-[168px] shrink-0"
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
                            {lotWaUrl ? (
                              <a
                                href={lotWaUrl}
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
          <div className="hamsco-card-static p-6 sm:p-8 text-center bg-white space-y-3 my-auto">
            <div className="mx-auto w-40 aspect-[4/3] rounded-xl overflow-hidden border border-[var(--hamsco-sand)] bg-[var(--hamsco-surface-warm)]">
              <img
                src={MASCOT_ILLUSTRATIONS.inspeccion.url}
                alt={MASCOT_ILLUSTRATIONS.inspeccion.alt}
                width={MASCOT_ILLUSTRATIONS.inspeccion.width}
                height={MASCOT_ILLUSTRATIONS.inspeccion.height}
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="text-lg">Sin lotes con esos filtros</h3>
            <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] max-w-md mx-auto">
              El inventario rota cada semana. Limpia los filtros o pide disponibilidad vigente.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={clearFilters}
                className="hamsco-btn-primary text-xs sm:text-sm min-h-[40px]"
              >
                Ver todos los lotes
              </button>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hamsco-btn-whatsapp text-xs sm:text-sm min-h-[40px]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Consultar WhatsApp</span>
                </a>
              ) : (
                <Link href="/cotizar" className="hamsco-btn-outline text-xs sm:text-sm min-h-[40px]">
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Cotizar lote</span>
                </Link>
              )}
            </div>
          </div>
        )}

        {filtered.length > 1 ? (
          <div className="flex items-center justify-center gap-1.5 pt-1 shrink-0">
            {filtered.map((lot, idx) => (
              <button
                key={lot.id}
                type="button"
                onClick={() => slideTo(idx)}
                aria-label={`Ver lote ${idx + 1}: ${lot.title}`}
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
