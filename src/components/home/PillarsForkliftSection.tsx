'use client'

import Link from 'next/link'
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Package } from 'lucide-react'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import { HamscoForkliftSvg } from './HamscoForkliftSvg'

export interface PillarPalletItem {
  etiqueta?: string | null
  titulo: string
  descripcion: string
  enlaceTexto?: string | null
  enlaceUrl?: string | null
  isExternal?: boolean
}

interface PillarsForkliftSectionProps {
  badge?: string | null
  heading?: string | null
  subtitle?: string | null
  items: PillarPalletItem[]
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

/**
 * Sección Pilares con montacargas:
 * - Escritorio (>=1024px): carril `position: sticky` 100% nativo con amortiguación exponencial
 *   (cero `preventDefault`, cero rebotes por inercia de trackpad y cero trabas).
 * - Móvil / Tablet (<1024px): tarjetas 100% legibles en carrusel táctil horizontal con snap
 *   sincronizado en tiempo real con el movimiento del montacargas en la pista inferior.
 */
export function PillarsForkliftSection({
  badge,
  heading,
  subtitle,
  items,
}: PillarsForkliftSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const mobileTrackRef = useRef<HTMLDivElement>(null)
  const total = Math.max(1, items.length)

  const [isDesktopRunway, setIsDesktopRunway] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [progress, setProgress] = useState(1)
  const [direction, setDirection] = useState<'forward' | 'reverse'>('forward')
  const [wheelAngle, setWheelAngle] = useState(0)
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0)

  const currentProgressRef = useRef(1)
  const targetProgressRef = useRef(1)
  const wheelAngleRef = useRef(0)
  const rafRef = useRef(0)
  const lastFrameRef = useRef(0)

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqDesktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)')

    const syncEnv = () => {
      const reduced = mqReduced.matches
      const desktop = mqDesktop.matches && !reduced
      setReducedMotion(reduced)
      setIsDesktopRunway(desktop)
      if (reduced) {
        currentProgressRef.current = total
        targetProgressRef.current = total
        setProgress(total)
      }
    }

    syncEnv()
    mqReduced.addEventListener('change', syncEnv)
    mqDesktop.addEventListener('change', syncEnv)
    return () => {
      mqReduced.removeEventListener('change', syncEnv)
      mqDesktop.removeEventListener('change', syncEnv)
    }
  }, [total])

  // Escritorio: progreso continuo y amortiguado leyendo el scroll nativo del carril sticky
  useEffect(() => {
    if (!isDesktopRunway || reducedMotion) return
    const section = sectionRef.current
    if (!section) return

    const getHeaderH = () =>
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--hamsco-header-h'),
      ) || 88

    const computeTargetFromScroll = () => {
      const rect = section.getBoundingClientRect()
      const headerH = getHeaderH()
      const vh = window.innerHeight || 800
      const stickyViewportH = Math.max(360, vh - headerH)
      const runwayTravel = Math.max(1, rect.height - stickyViewportH)

      if (rect.top >= vh) {
        return 0.85
      }
      if (rect.top > headerH) {
        // Entrada suave al acercarse: el primer pallet llega sin esperar a bloquear el scroll
        const enterRatio = clamp((vh - rect.top) / Math.max(1, vh - headerH), 0, 1)
        return 0.45 + enterRatio * 0.55
      }

      const scrolledInRunway = clamp((headerH - rect.top) / runwayTravel, 0, 1)
      return 1 + scrolledInRunway * Math.max(0, total - 1)
    }

    const tick = (now: number) => {
      const dt = lastFrameRef.current ? Math.min(0.05, (now - lastFrameRef.current) / 1000) : 0.016
      lastFrameRef.current = now

      const target = targetProgressRef.current
      const prev = currentProgressRef.current
      const diff = target - prev

      if (Math.abs(diff) < 0.002) {
        currentProgressRef.current = target
        setProgress(target)
        rafRef.current = 0
        lastFrameRef.current = 0
        return
      }

      const factor = 1 - Math.exp(-11 * dt)
      const next = prev + diff * factor
      const delta = next - prev

      if (Math.abs(delta) > 0.0005) {
        setDirection(delta >= 0 ? 'forward' : 'reverse')
        wheelAngleRef.current += delta * 520
        setWheelAngle(wheelAngleRef.current)
      }

      currentProgressRef.current = next
      setProgress(next)
      rafRef.current = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (!rafRef.current) {
        lastFrameRef.current = 0
        rafRef.current = window.requestAnimationFrame(tick)
      }
    }

    const onScrollOrResize = () => {
      targetProgressRef.current = computeTargetFromScroll()
      startLoop()
    }

    // Sincronización inicial sin salto brusco
    const initial = computeTargetFromScroll()
    currentProgressRef.current = initial
    targetProgressRef.current = initial
    setProgress(initial)

    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
    }
  }, [isDesktopRunway, reducedMotion, total])

  // Móvil/Tablet: sincroniza la pista del montacargas con el carrusel horizontal nativo
  const syncMobileCarousel = useCallback(() => {
    const track = mobileTrackRef.current
    if (!track || isDesktopRunway) return

    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth)
    const ratio = clamp(track.scrollLeft / maxScroll, 0, 1)
    const nextProgress = 1 + ratio * Math.max(0, total - 1)
    const delta = nextProgress - currentProgressRef.current

    if (Math.abs(delta) > 0.002) {
      setDirection(delta >= 0 ? 'forward' : 'reverse')
      wheelAngleRef.current += delta * 520
      setWheelAngle(wheelAngleRef.current)
      currentProgressRef.current = nextProgress
      setProgress(nextProgress)
    }

    const activeIdx = Math.round(ratio * (total - 1))
    setMobileActiveIdx(activeIdx)
  }, [isDesktopRunway, total])

  function stepToSlot(slotIndexZeroBased: number) {
    const clampedIdx = clamp(slotIndexZeroBased, 0, total - 1)

    if (!isDesktopRunway) {
      const track = mobileTrackRef.current
      const card = track?.querySelectorAll<HTMLElement>('[data-pillar-card]')[clampedIdx]
      if (track && card) {
        track.scrollTo({
          left: Math.max(0, card.offsetLeft - 4),
          behavior: reducedMotion ? 'auto' : 'smooth',
        })
      }
      setMobileActiveIdx(clampedIdx)
      const nextP = clampedIdx + 1
      setDirection(nextP >= currentProgressRef.current ? 'forward' : 'reverse')
      wheelAngleRef.current += (nextP - currentProgressRef.current) * 520
      setWheelAngle(wheelAngleRef.current)
      currentProgressRef.current = nextP
      setProgress(nextP)
      return
    }

    const section = sectionRef.current
    if (!section) return
    const headerH =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--hamsco-header-h'),
      ) || 88
    const stickyViewportH = Math.max(360, window.innerHeight - headerH)
    const runwayTravel = Math.max(0, section.offsetHeight - stickyViewportH)
    const sectionTopDoc = section.getBoundingClientRect().top + window.scrollY
    const ratio = total > 1 ? clampedIdx / (total - 1) : 1
    const destY = Math.max(0, Math.round(sectionTopDoc - headerH + ratio * runwayTravel))
    window.scrollTo({
      top: destY,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  const placedCount = isDesktopRunway
    ? Math.min(total, Math.max(1, Math.floor(progress + 0.25)))
    : mobileActiveIdx + 1
  const normalizedProgress = clamp(progress, 0.45, total)
  const isComplete = normalizedProgress >= total - 0.05
  const activeIdx = isDesktopRunway
    ? Math.min(total - 1, Math.floor(Math.max(0, normalizedProgress - 0.01)))
    : mobileActiveIdx

  const slotCenterPct = (index: number) => ((index + 0.5) / total) * 100

  let forkliftX = slotCenterPct(0)
  let forkLift = 0.15
  let forkliftFacing: 'right' | 'left' = direction === 'forward' ? 'right' : 'left'
  let carryingMiniCargo = false

  if (isDesktopRunway && !reducedMotion) {
    const continuousIdx = clamp(normalizedProgress - 1, 0, Math.max(0, total - 1))
    const rawPct =
      total > 1
        ? slotCenterPct(0) +
          (continuousIdx / (total - 1)) * (slotCenterPct(total - 1) - slotCenterPct(0))
        : 50
    forkliftX = clamp(rawPct, 8, 92)
    const fractional = continuousIdx - Math.floor(continuousIdx)
    const inTransit = fractional > 0.08 && fractional < 0.85 && !isComplete
    forkLift = inTransit ? 0.82 : 0.12
    carryingMiniCargo = inTransit
    forkliftFacing = isComplete ? 'left' : direction === 'forward' ? 'right' : 'left'
  } else {
    const mobileRatio = total > 1 ? (normalizedProgress - 1) / (total - 1) : 0.5
    forkliftX = clamp(12 + mobileRatio * 76, 10, 90)
    forkLift = mobileActiveIdx < total - 1 ? 0.55 : 0.12
    carryingMiniCargo = mobileActiveIdx < total - 1
    forkliftFacing = direction === 'forward' ? 'right' : 'left'
  }

  const currentStepIdx = isDesktopRunway
    ? clamp(Math.round(normalizedProgress) - 1, 0, total - 1)
    : mobileActiveIdx

  return (
    <section
      id="pilares-hamsco"
      ref={sectionRef}
      data-hamsco-box-section="true"
      aria-label={heading || 'Nuestros pilares'}
      className={`relative z-10 bg-[#F7F3EC] border-b border-[var(--hamsco-sand)] scroll-mt-[var(--hamsco-header-h)] ${
        isDesktopRunway ? 'lg:min-h-[210vh]' : ''
      }`}
    >
      <div
        className={`${
          isDesktopRunway
            ? 'lg:sticky lg:top-[var(--hamsco-header-h)] lg:min-h-[calc(100svh-var(--hamsco-header-h))]'
            : ''
        } relative flex flex-col justify-between overflow-x-clip`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(252, 212, 120, 0.28) 0%, transparent 72%), linear-gradient(180deg, #FAF8F5 0%, #F2ECE2 100%)',
          }}
        />

        <div className="relative z-10 hamsco-container flex-1 flex flex-col justify-between py-8 sm:py-9 lg:py-6 min-h-0 gap-5 lg:gap-4">
          {/* Encabezado limpio */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 shrink-0">
            <div className="max-w-2xl space-y-1.5">
              {badge ? <span className="hamsco-badge">{badge}</span> : null}
              {heading ? (
                <h2 className="!text-[clamp(1.3rem,2.1vw,1.85rem)] !leading-tight">{heading}</h2>
              ) : null}
              {subtitle ? (
                <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] line-clamp-2">
                  {subtitle}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-white border border-[var(--hamsco-sand)] text-[var(--hamsco-ink-strong)] tabular-nums">
                <Package className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)]" aria-hidden="true" />
                <span>
                  {placedCount}/{total}
                </span>
              </span>

              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepToSlot(currentStepIdx - 1)}
                  disabled={currentStepIdx <= 0}
                  aria-label="Pallet anterior"
                  className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-lg border border-[var(--hamsco-control-border)] bg-white text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepToSlot(currentStepIdx + 1)}
                  disabled={currentStepIdx >= total - 1}
                  aria-label="Siguiente pallet"
                  className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-lg border border-[var(--hamsco-control-border)] bg-white text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bahía de Pallets: carrusel táctil legible en móvil / cuadrícula coreografiada en escritorio */}
          <div className="relative flex-1 flex flex-col justify-center min-h-0">
            <div
              ref={mobileTrackRef}
              onScroll={syncMobileCarousel}
              className={`flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 -mx-4 px-4 lg:mx-0 lg:px-0 lg:pb-0 lg:overflow-visible lg:grid ${
                total === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              } lg:gap-4 items-stretch`}
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {items.map((item, idx) => {
                const slotLocal = clamp(normalizedProgress - idx, 0, 1)
                const isPlaced = !isDesktopRunway || reducedMotion || slotLocal >= 0.72
                const isArriving = isDesktopRunway && !reducedMotion && !isPlaced && slotLocal > 0.05

                let translateX = 0
                let translateY = 0
                let opacity = 1
                let scale = 1

                if (isDesktopRunway && !reducedMotion) {
                  if (isPlaced) {
                    translateX = 0
                    translateY = 0
                    opacity = 1
                    scale = 1
                  } else if (isArriving) {
                    const eased = 1 - Math.pow(1 - slotLocal / 0.72, 2.2)
                    translateX = (1 - eased) * -36
                    translateY = (1 - eased) * -14
                    opacity = 0.45 + eased * 0.55
                    scale = 0.965 + eased * 0.035
                  } else {
                    translateX = -18
                    translateY = -10
                    opacity = 0.42
                    scale = 0.96
                  }
                }

                const isMobileHighlighted = !isDesktopRunway && idx === mobileActiveIdx

                return (
                  <div
                    key={`${item.titulo}-${idx}`}
                    data-pillar-card
                    className="relative flex flex-col snap-start shrink-0 w-[82vw] max-w-[340px] sm:w-[46vw] sm:max-w-[360px] lg:w-auto lg:max-w-none"
                  >
                    <article
                      style={
                        isDesktopRunway && !reducedMotion
                          ? {
                              transform: `translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
                              opacity: Number(opacity.toFixed(3)),
                              transition:
                                'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease-out',
                            }
                          : undefined
                      }
                      className={`relative flex flex-col flex-1 will-change-transform transition-transform duration-200 ${
                        isMobileHighlighted ? 'scale-[1.01]' : ''
                      }`}
                    >
                      <div
                        className={`hamsco-pallet-wood rounded-t-xl border-2 p-2.5 flex flex-col flex-1 shadow-[0_10px_22px_-12px_rgba(46,43,40,0.32)] ${
                          isMobileHighlighted || (isDesktopRunway && idx === activeIdx)
                            ? 'border-[#5A3614]'
                            : 'border-[#8C5D2D]'
                        }`}
                      >
                        <div className="flex items-center justify-between px-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5A3614]">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#5A3614]/70" />
                            <span>PLT-0{idx + 1}</span>
                          </span>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#5A3614]/70" />
                        </div>

                        <div className="bg-[#FFFDF9] border border-[#C69C6D] rounded-lg p-4 flex flex-col flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle2
                              className="w-4 h-4 text-[var(--hamsco-amber-deep)] shrink-0"
                              aria-hidden="true"
                            />
                            {item.etiqueta ? (
                              <span className="text-[11px] font-bold text-[var(--hamsco-amber-deep)] truncate">
                                {item.etiqueta}
                              </span>
                            ) : null}
                          </div>

                          <h3 className="!text-base leading-snug mb-1.5 text-[var(--hamsco-ink-strong)]">
                            {item.titulo}
                          </h3>
                          <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] leading-relaxed flex-1">
                            {item.descripcion}
                          </p>

                          {item.enlaceUrl ? (
                            <div className="pt-2.5 mt-3 border-t border-[var(--hamsco-sand)]/70">
                              {item.isExternal ? (
                                <a
                                  href={item.enlaceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hamsco-link text-xs min-h-[36px]"
                                >
                                  <span>{item.enlaceTexto || 'Ver detalle'}</span>
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                              ) : (
                                <Link href={item.enlaceUrl} className="hamsco-link text-xs min-h-[36px]">
                                  <span>{item.enlaceTexto || 'Ver detalle'}</span>
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </Link>
                              )}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="hamsco-pallet-plank h-2 w-full rounded-b-[2px]" />
                      <div className="grid grid-cols-5 gap-1 px-1.5 pt-0.5 bg-[#2E2B28]/10 rounded-b-md">
                        <div className="hamsco-pallet-foot h-3 rounded-b-sm" />
                        <div />
                        <div className="hamsco-pallet-foot h-3 rounded-b-sm" />
                        <div />
                        <div className="hamsco-pallet-foot h-3 rounded-b-sm" />
                      </div>
                    </article>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Pista animada del Montacargas con Mascota Hamsco (adaptada a móvil y escritorio) */}
          <div className="relative shrink-0">
            <div className="relative h-16 sm:h-20 lg:h-[86px] w-full rounded-xl border border-[var(--hamsco-sand)] bg-[#EDE6DA] overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-x-4 bottom-2.5 sm:bottom-3 h-1 rounded-full"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #FBA904 0px, #FBA904 18px, transparent 18px, transparent 30px)',
                }}
              />

              <div
                aria-hidden="true"
                className="absolute left-0 bottom-0 h-1 bg-[var(--hamsco-blue-slate-text)] transition-[width] duration-150"
                style={{ width: `${clamp((placedCount / total) * 100, 12, 100)}%` }}
              />

              <div
                style={{
                  left: `${forkliftX.toFixed(1)}%`,
                  transform: 'translateX(-50%)',
                  transition: reducedMotion ? undefined : 'left 140ms ease-out',
                }}
                className="absolute bottom-0.5 sm:bottom-1 will-change-transform pointer-events-none"
              >
                <HamscoForkliftSvg
                  forkLift={forkLift}
                  wheelDeg={wheelAngle}
                  facing={forkliftFacing}
                  carryingCargo={carryingMiniCargo}
                  className="w-24 h-16 sm:w-28 sm:h-20 lg:w-32 lg:h-[84px] drop-shadow-sm"
                />
              </div>

              <div className="absolute top-2 right-2.5 sm:right-3 flex items-center gap-1.5">
                {items.map((_, idx) => {
                  const done = idx < placedCount
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => stepToSlot(idx)}
                      aria-label={`Ir al pallet ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        done
                          ? 'w-5 bg-[var(--hamsco-amber-deep)]'
                          : 'w-2.5 bg-[var(--hamsco-control-border)]/50 hover:bg-[var(--hamsco-amber)]'
                      }`}
                    />
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
