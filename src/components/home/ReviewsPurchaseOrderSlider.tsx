'use client'

import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Star,
} from 'lucide-react'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { TestimonialItem } from '@/lib/fallback-data'

interface ReviewsPurchaseOrderSliderProps {
  badge?: string | null
  heading: string
  testimonials: TestimonialItem[]
}

/**
 * Sección Prueba Social Real:
 * - Slider horizontal de reseñas con estilo de Órdenes de Compra (OC)
 * - Reacciona a botones Anterior/Siguiente, scroll en eje X y arrastre
 * - Altura máxima calc(100svh - header), sin invadir header
 */
export function ReviewsPurchaseOrderSlider({
  badge,
  heading,
  testimonials,
}: ReviewsPurchaseOrderSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(testimonials.length > 1)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const dragRef = useRef({ active: false, startX: 0, startScrollLeft: 0 })

  const syncScroll = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    setCanPrev(el.scrollLeft > 8)
    setCanNext(el.scrollLeft < maxScroll - 8)

    const firstCard = el.querySelector<HTMLElement>('[data-po-slide]')
    if (firstCard) {
      const gap = parseFloat(window.getComputedStyle(el).columnGap || '24') || 24
      const step = firstCard.offsetWidth + gap
      if (step > 0) setActiveIndex(Math.round(el.scrollLeft / step))
    }
  }, [])

  useEffect(() => {
    syncScroll()
    const el = trackRef.current
    if (!el) return
    const ro = new ResizeObserver(syncScroll)
    ro.observe(el)
    return () => ro.disconnect()
  }, [syncScroll, testimonials.length])

  function getStep(): number {
    const el = trackRef.current
    if (!el) return 420
    const firstCard = el.querySelector<HTMLElement>('[data-po-slide]')
    if (!firstCard) return el.clientWidth * 0.7
    const gap = parseFloat(window.getComputedStyle(el).columnGap || '24') || 24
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
    if ((e.target as HTMLElement).closest('a, button')) return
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

  if (testimonials.length === 0) return null

  return (
    <section
      id="prueba-real"
      data-hamsco-box-section="true"
      aria-label={heading}
      className="hamsco-home-section-full flex flex-col justify-between bg-white border-b border-[var(--hamsco-sand)]"
    >
      <div className="hamsco-container flex-1 flex flex-col justify-between py-8 sm:py-9 lg:py-6 min-h-0 gap-4">
        {/* Cabecera + controles del slider */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 shrink-0">
          <div className="max-w-2xl space-y-1">
            {badge ? <span className="hamsco-badge">{badge}</span> : null}
            <h2 className="!text-[clamp(1.3rem,2.2vw,1.95rem)] !leading-tight">{heading}</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-mono font-bold text-[var(--hamsco-blue-slate-text)] px-2.5 py-1 rounded bg-[var(--hamsco-canvas)] border border-[var(--hamsco-sand)] tabular-nums">
              OC {String(Math.min(testimonials.length, activeIndex + 1)).padStart(2, '0')} /{' '}
              {String(testimonials.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => slideBy(-1)}
              disabled={!canPrev}
              aria-label="Orden de compra anterior"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--hamsco-control-border)] bg-white text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => slideBy(1)}
              disabled={!canNext}
              aria-label="Siguiente orden de compra"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--hamsco-control-border)] bg-white text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slider de Órdenes de Compra */}
        <div className="flex-1 flex items-center min-h-0 my-2">
          <div
            ref={trackRef}
            tabIndex={0}
            role="region"
            aria-roledescription="carrusel"
            aria-label="Reseñas de clientes en formato orden de compra"
            onScroll={syncScroll}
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
            className={`hamsco-x-slider w-full gap-6 pb-3 pt-1 items-stretch ${
              isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
            }`}
          >
            {testimonials.map((t, idx) => {
              const folio = `OC-HMX-${String(idx + 1).padStart(3, '0')}`
              const stars = Math.min(5, Math.max(1, t.rating))

              return (
                <article
                  key={t.id}
                  data-po-slide
                  className="snap-start shrink-0 w-[86vw] max-w-[380px] sm:w-[70vw] sm:max-w-[440px] md:w-[56%] md:max-w-none lg:w-[46%] flex flex-col"
                >
                  <blockquote className="hamsco-po-paper relative flex-1 flex flex-col m-0 rounded-xl border-2 border-[#162044]/85 overflow-hidden shadow-[0_14px_30px_-16px_rgba(22,32,68,0.28)]">
                    {/* Membrete superior estilo Orden de Compra */}
                    <div className="bg-[#162044] text-white px-4 py-3 flex items-center justify-between gap-3 border-b-4 border-[var(--hamsco-amber)]">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileSpreadsheet
                          className="w-4 h-4 text-[var(--hamsco-amber-soft)] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-xs tracking-wider uppercase text-white leading-tight">
                            Orden de Compra
                          </p>
                          <p className="text-[10px] text-white/75 truncate">
                            HAMSCO® · Recepción y conformidad
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="block font-mono text-xs font-bold text-[var(--hamsco-amber-soft)] tabular-nums">
                          {folio}
                        </span>
                        <span className="inline-block text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#157A3D] text-white font-bold">
                          Entregada
                        </span>
                      </div>
                    </div>

                    {/* Bloque tabular de datos de la OC */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-[var(--hamsco-sand)] bg-[#FAF8F5]/95 text-xs">
                      <div className="px-3.5 sm:px-4 py-2 sm:py-2.5 sm:border-r border-[var(--hamsco-sand)]">
                        <span className="block text-[10px] uppercase tracking-wider font-bold text-[var(--hamsco-ink-muted)]">
                          Comprador
                        </span>
                        <span className="font-display text-sm text-[var(--hamsco-ink-strong)]">
                          {t.authorName}
                        </span>
                      </div>
                      <div className="px-3.5 sm:px-4 py-2 sm:py-2.5 border-t sm:border-t-0 border-[var(--hamsco-sand)]">
                        <span className="block text-[10px] uppercase tracking-wider font-bold text-[var(--hamsco-ink-muted)]">
                          Destino / Plaza
                        </span>
                        <span className="font-semibold text-sm text-[var(--hamsco-ink-strong)]">
                          {t.city}
                        </span>
                      </div>
                      <div className="px-3.5 sm:px-4 py-2 border-t sm:border-r border-[var(--hamsco-sand)]">
                        <span className="block text-[10px] uppercase tracking-wider font-bold text-[var(--hamsco-ink-muted)]">
                          Modalidad / Perfil
                        </span>
                        <span className="font-semibold text-xs text-[var(--hamsco-blue-slate-text)]">
                          {t.buyerType}
                        </span>
                      </div>
                      <div className="px-3.5 sm:px-4 py-2 border-t border-[var(--hamsco-sand)]">
                        <span className="block text-[10px] uppercase tracking-wider font-bold text-[var(--hamsco-ink-muted)]">
                          Concepto / Lote
                        </span>
                        <span className="font-semibold text-xs text-[var(--hamsco-ink-strong)] line-clamp-1">
                          {t.purchasedLotSummary || 'Lote de liquidación verificado'}
                        </span>
                      </div>
                    </div>

                    {/* Cuerpo: Observaciones del cliente (reseña) */}
                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--hamsco-ink-muted)]">
                            Observaciones de recepción
                          </span>
                          <div
                            className="flex items-center gap-0.5 text-[var(--hamsco-amber-deep)]"
                            aria-label={`Calificación ${stars} de 5`}
                          >
                            {Array.from({ length: stars }).map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            ))}
                            <span className="ml-1 text-xs font-bold tabular-nums text-[var(--hamsco-ink-strong)]">
                              {stars}.0
                            </span>
                          </div>
                        </div>

                        <p className="text-sm sm:text-base text-[var(--hamsco-ink-strong)] leading-relaxed">
                          “{t.quote}”
                        </p>
                      </div>

                      {/* Pie de firma + sello */}
                      <footer className="pt-3 border-t border-dashed border-[var(--hamsco-control-border)]/70 flex items-center justify-between gap-3">
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-[var(--hamsco-ink-muted)]">
                            Recibido conforme
                          </span>
                          <span className="text-xs font-semibold text-[var(--hamsco-ink-strong)]">
                            {t.authorName} · {t.city}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded border-2 border-[#3E5F94] text-[#3E5F94] bg-[#EEF3FA] text-[10px] font-display uppercase tracking-wider -rotate-3">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Aprobada</span>
                        </span>
                      </footer>
                    </div>
                  </blockquote>
                </article>
              )
            })}
          </div>
        </div>

        {/* Puntos de navegación limpios */}
        <div className="flex items-center justify-center gap-1.5 pt-1 shrink-0">
          {testimonials.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => slideTo(idx)}
              aria-label={`Ver orden de compra de ${t.authorName}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? 'w-6 bg-[#162044]'
                  : 'w-2 bg-[var(--hamsco-control-border)]/45 hover:bg-[var(--hamsco-blue-slate)]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
