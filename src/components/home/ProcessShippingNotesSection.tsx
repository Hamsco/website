'use client'

import Link from 'next/link'
import { ArrowRight, Check, PackageCheck, Truck } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'

export interface ProcessNoteStep {
  numero: string
  titulo: string
  descripcion: string
  imageUrl?: string
  imageAlt?: string
}

interface ProcessShippingNotesSectionProps {
  badge?: string | null
  heading?: string | null
  subtitle?: string | null
  steps: ProcessNoteStep[]
  guideHref?: string
  guideLabel?: string
}

const NOTE_TILTS = [-1.8, 1.3, -1.2, 1.5, -1.0]
const MOBILE_TILTS = [-0.6, 0.5, -0.5, 0.6, -0.4]
const ROUTE_CODES = ['MX-CP01', 'MX-QT02', 'MX-EV03', 'MX-EN04', 'MX-PS05']
const BARCODE_PATTERN = [3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 3, 2, 1, 2, 1, 4, 1, 2]

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

/**
 * Sección Proceso Simple:
 * - Escritorio (>=1024px): carril `position: sticky` nativo con amortiguación exponencial;
 *   las notas de envío se pegan progresivamente sin `preventDefault` ni rebotes.
 * - Móvil / Tablet (<1024px): pila vertical 100% legible donde cada guía se sella suavemente
 *   al entrar en pantalla mediante IntersectionObserver (`once: true`) sin trabar el scroll.
 */
export function ProcessShippingNotesSection({
  badge,
  heading,
  subtitle,
  steps,
  guideHref = '/como-comprar',
  guideLabel = 'Ver guía de compra y envíos',
}: ProcessShippingNotesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const noteRefs = useRef<(HTMLLIElement | null)[]>([])
  const total = Math.max(1, steps.length)

  const [isDesktopRunway, setIsDesktopRunway] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [stuckProgress, setStuckProgress] = useState(1)
  const [mobileRevealed, setMobileRevealed] = useState<boolean[]>(() =>
    steps.map((_, idx) => idx === 0),
  )

  const currentProgressRef = useRef(1)
  const targetProgressRef = useRef(1)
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
        setStuckProgress(total)
        setMobileRevealed(steps.map(() => true))
      }
    }

    syncEnv()
    mqReduced.addEventListener('change', syncEnv)
    mqDesktop.addEventListener('change', syncEnv)
    return () => {
      mqReduced.removeEventListener('change', syncEnv)
      mqDesktop.removeEventListener('change', syncEnv)
    }
  }, [total, steps])

  // Escritorio: scroll nativo sobre carril sticky + amortiguación exponencial
  useEffect(() => {
    if (!isDesktopRunway || reducedMotion) return
    const section = sectionRef.current
    if (!section) return

    const getHeaderH = () =>
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--hamsco-header-h'),
      ) || 88

    const computeTarget = () => {
      const rect = section.getBoundingClientRect()
      const headerH = getHeaderH()
      const vh = window.innerHeight || 800
      const stickyViewportH = Math.max(360, vh - headerH)
      const runwayTravel = Math.max(1, rect.height - stickyViewportH)

      if (rect.top >= vh) return 0.9
      if (rect.top > headerH) {
        const enterRatio = clamp((vh - rect.top) / Math.max(1, vh - headerH), 0, 1)
        return 0.65 + enterRatio * 0.35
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
        setStuckProgress(target)
        rafRef.current = 0
        lastFrameRef.current = 0
        return
      }

      const next = prev + diff * (1 - Math.exp(-11 * dt))
      currentProgressRef.current = next
      setStuckProgress(next)
      rafRef.current = window.requestAnimationFrame(tick)
    }

    const onScrollOrResize = () => {
      targetProgressRef.current = computeTarget()
      if (!rafRef.current) {
        lastFrameRef.current = 0
        rafRef.current = window.requestAnimationFrame(tick)
      }
    }

    const initial = computeTarget()
    currentProgressRef.current = initial
    targetProgressRef.current = initial
    setStuckProgress(initial)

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

  // Móvil / Tablet: cada guía se sella una sola vez al entrar en viewport (cero rebote, 100% legible)
  useEffect(() => {
    if (isDesktopRunway || reducedMotion) return
    if (typeof IntersectionObserver === 'undefined') {
      setMobileRevealed(steps.map(() => true))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const idx = Number((entry.target as HTMLElement).dataset.stepIndex)
          if (!Number.isNaN(idx)) {
            setMobileRevealed((prev) => {
              if (prev[idx]) return prev
              const next = [...prev]
              next[idx] = true
              return next
            })
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )

    noteRefs.current.forEach((el) => {
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [isDesktopRunway, reducedMotion, steps])

  function jumpToStep(idx: number) {
    if (!isDesktopRunway) {
      setMobileRevealed((prev) => prev.map((v, i) => (i <= idx ? true : v)))
      noteRefs.current[idx]?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      })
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
    const ratio = total > 1 ? idx / (total - 1) : 1
    const destY = Math.max(0, Math.round(sectionTopDoc - headerH + ratio * runwayTravel))
    window.scrollTo({
      top: destY,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  const stuckCount = isDesktopRunway
    ? Math.min(total, Math.max(1, Math.floor(stuckProgress + 0.2)))
    : Math.max(1, mobileRevealed.filter(Boolean).length)

  return (
    <section
      id="proceso-simple"
      ref={sectionRef}
      data-hamsco-box-section="true"
      aria-label={heading || 'Proceso simple'}
      className={`relative z-10 bg-[#EFE8DC] border-b border-[var(--hamsco-sand)] scroll-mt-[var(--hamsco-header-h)] ${
        isDesktopRunway ? 'lg:min-h-[205vh]' : ''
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
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 75% 60% at 85% 15%, rgba(251, 169, 4, 0.14) 0%, transparent 65%), radial-gradient(ellipse 50% 60% at 12% 90%, rgba(88, 124, 180, 0.12) 0%, transparent 65%)',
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

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border border-[var(--hamsco-sand)] text-xs font-bold text-[var(--hamsco-ink-strong)] tabular-nums">
                <Truck
                  className="w-3.5 h-3.5 text-[var(--hamsco-blue-slate-text)]"
                  aria-hidden="true"
                />
                <span>
                  {stuckCount}/{total}
                </span>
              </span>

              <Link href={guideHref} className="hamsco-link text-xs sm:text-sm min-h-[36px]">
                <span>{guideLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Tablero de Notas de Envío: vertical legible en móvil / 4 columnas en escritorio */}
          <div className="flex-1 flex items-center min-h-0">
            <ol
              className={`w-full grid grid-cols-1 sm:grid-cols-2 ${
                total <= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              } gap-5 sm:gap-5 list-none p-0 m-0 pt-2`}
            >
              {steps.map((step, idx) => {
                const routeCode = ROUTE_CODES[idx % ROUTE_CODES.length]
                const desktopTilt = NOTE_TILTS[idx % NOTE_TILTS.length]
                const mobileTilt = MOBILE_TILTS[idx % MOBILE_TILTS.length]

                const localDesktop = clamp(stuckProgress - idx, 0, 1)
                const isMobileVisible = mobileRevealed[idx] || reducedMotion
                const isStuck = isDesktopRunway
                  ? localDesktop >= 0.78 || reducedMotion
                  : isMobileVisible

                let transformStyle: string | undefined
                let opacityVal = 1
                let tapeScale = 1

                if (reducedMotion) {
                  transformStyle = `rotate(${isDesktopRunway ? desktopTilt : 0}deg)`
                  opacityVal = 1
                  tapeScale = 1
                } else if (isDesktopRunway) {
                  const easeOut = 1 - Math.pow(1 - localDesktop, 3)
                  const liftY = (1 - easeOut) * -28
                  const scale = 1 + (1 - easeOut) * 0.06
                  const rot = desktopTilt + (1 - easeOut) * (idx % 2 === 0 ? -4 : 4)
                  opacityVal = 0.45 + easeOut * 0.55
                  tapeScale = clamp((localDesktop - 0.25) / 0.55, 0, 1)
                  transformStyle = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`
                } else {
                  const liftY = isMobileVisible ? 0 : 16
                  transformStyle = `translate3d(0, ${liftY}px, 0) rotate(${isMobileVisible ? mobileTilt : 0}deg)`
                  opacityVal = isMobileVisible ? 1 : 0.72
                  tapeScale = isMobileVisible ? 1 : 0.2
                }

                return (
                  <li
                    key={`${step.titulo}-${idx}`}
                    ref={(node) => {
                      noteRefs.current[idx] = node
                    }}
                    data-step-index={idx}
                    onClick={() => jumpToStep(idx)}
                    style={{
                      transform: transformStyle,
                      opacity: Number(opacityVal.toFixed(3)),
                      transition: reducedMotion
                        ? undefined
                        : isDesktopRunway
                          ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease-out'
                          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease-out',
                    }}
                    className="relative will-change-transform cursor-pointer"
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        transform: `translateX(-50%) scaleX(${tapeScale.toFixed(3)})`,
                        opacity: tapeScale,
                      }}
                      className="hamsco-packing-tape absolute -top-2.5 left-1/2 z-20 w-24 h-5 rounded-[2px] shadow-xs transition-all duration-200"
                    />

                    <div
                      className="hamsco-waybill-paper relative rounded-md border-2 border-[#2E2B28] overflow-hidden flex flex-col h-full"
                      style={{
                        boxShadow: isStuck
                          ? '0 10px 22px -10px rgba(46, 43, 40, 0.26)'
                          : '0 18px 28px -12px rgba(46, 43, 40, 0.28)',
                      }}
                    >
                      <div className="bg-[#2E2B28] text-white px-3 py-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[var(--hamsco-amber)] text-[#2E2B28] font-display text-[11px] tabular-nums">
                            {step.numero}
                          </span>
                          <span className="text-[10px] font-bold tracking-wider uppercase truncate">
                            GUÍA HAMSCO
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-[var(--hamsco-amber-soft)] tabular-nums shrink-0">
                          {routeCode}
                        </span>
                      </div>

                      <div className="px-3 py-1.5 bg-[#FAF4E8] border-b border-dashed border-[#8E827A] flex items-center justify-between text-[10px] font-bold text-[var(--hamsco-ink-strong)]">
                        <span>ORIGEN: ALMACÉN</span>
                        <span className="text-[var(--hamsco-amber-deep)]">→ DESTINO: TU CP</span>
                      </div>

                      <div className="p-4 flex flex-col flex-1 gap-2.5">
                        <div className="flex items-start justify-between gap-2.5">
                          <h3 className="!text-base leading-snug text-[var(--hamsco-ink-strong)]">
                            {step.titulo}
                          </h3>
                          {step.imageUrl ? (
                            <div className="w-12 h-10 rounded border border-[var(--hamsco-sand)] overflow-hidden bg-white shrink-0">
                              <img
                                src={step.imageUrl}
                                alt={step.imageAlt || step.titulo}
                                width={96}
                                height={80}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <PackageCheck
                              className="w-5 h-5 text-[var(--hamsco-amber-deep)] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] leading-relaxed flex-1">
                          {step.descripcion}
                        </p>

                        <div className="pt-2 mt-1 border-t border-dashed border-[#8E827A]/80 flex items-end justify-between gap-2">
                          <div className="flex flex-col gap-1">
                            <div aria-hidden="true" className="flex items-stretch h-5 sm:h-6 gap-[1.5px]">
                              {BARCODE_PATTERN.map((w, bIdx) => (
                                <span
                                  key={bIdx}
                                  style={{ width: `${w}px` }}
                                  className="bg-[#2E2B28] inline-block h-full"
                                />
                              ))}
                            </div>
                            <span className="text-[9px] font-mono tracking-widest text-[var(--hamsco-ink-muted)] tabular-nums">
                              00{idx + 1}-HAMSCO-MX
                            </span>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border-2 text-[10px] font-display uppercase tracking-wider -rotate-6 transition-all duration-200 ${
                              isStuck
                                ? 'border-[#157A3D] text-[#157A3D] bg-[#E9F5EE] opacity-100 scale-100'
                                : 'border-[#8E827A] text-[#8E827A] opacity-55 scale-95'
                            }`}
                          >
                            <Check className="w-3 h-3" aria-hidden="true" />
                            <span>{isStuck ? 'LISTO' : 'EN RUTA'}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>

          {/* Puntos de progreso limpios */}
          <div className="flex items-center justify-center gap-1.5 pt-1 shrink-0">
            {steps.map((s, idx) => {
              const done = isDesktopRunway ? stuckProgress >= idx + 0.78 : mobileRevealed[idx]
              return (
                <button
                  key={s.numero}
                  type="button"
                  onClick={() => jumpToStep(idx)}
                  aria-label={`Ver paso ${s.numero}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    done
                      ? 'w-5 bg-[#2E2B28]'
                      : 'w-2.5 bg-[var(--hamsco-control-border)]/50 hover:bg-[var(--hamsco-amber)]'
                  }`}
                />
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
