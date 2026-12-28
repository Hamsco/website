'use client'

import React, { useEffect, useRef, useState } from 'react'

import { HamscoForkliftSvg, HamscoMascotCrateSvg } from './HamscoForkliftSvg'

type DeliveryPhase = 'hidden' | 'staging' | 'entering' | 'dropping' | 'leaving' | 'docked'

/**
 * Botón flotante "Volver al inicio":
 * - Luce como una caja de pallet de madera con la mascota de Hamsco.
 * - Al bajar de la portada, un montacargas entra desde la derecha con la caja elevada,
 *   la deposita en su posición final y luego retrocede hasta desaparecer por completo.
 */
export function BackToTopForkliftButton() {
  const [phase, setPhase] = useState<DeliveryPhase>('hidden')
  const [reducedMotion, setReducedMotion] = useState(false)
  const timersRef = useRef<number[]>([])
  const deliveredOnceRef = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  function clearTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight || 800
      const y = window.scrollY

      if (y > vh * 0.7) {
        if (!deliveredOnceRef.current) {
          deliveredOnceRef.current = true
          clearTimers()

          if (reducedMotion) {
            setPhase('docked')
            return
          }

          setPhase('staging')
          timersRef.current.push(
            window.setTimeout(() => setPhase('entering'), 40),
            window.setTimeout(() => setPhase('dropping'), 820),
            window.setTimeout(() => setPhase('leaving'), 1300),
            window.setTimeout(() => setPhase('docked'), 2150),
          )
        }
      } else if (y < vh * 0.25) {
        if (deliveredOnceRef.current) {
          deliveredOnceRef.current = false
          clearTimers()
          setPhase('hidden')
        }
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimers()
    }
  }, [reducedMotion])

  function handleBackToTop() {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  if (phase === 'hidden') return null

  const showForklift =
    phase === 'staging' || phase === 'entering' || phase === 'dropping' || phase === 'leaving'

  const crateX = phase === 'staging' ? 170 : 0
  const crateY = phase === 'staging' || phase === 'entering' ? -18 : 0

  const forkliftX =
    phase === 'staging' ? 236 : phase === 'entering' || phase === 'dropping' ? 66 : 250
  const forkliftOpacity = phase === 'leaving' ? 0 : 1
  const forkLift = phase === 'staging' || phase === 'entering' ? 0.82 : 0.04
  const wheelDeg =
    phase === 'staging' ? 0 : phase === 'entering' ? -360 : phase === 'dropping' ? -360 : 120

  return (
    <div
      className="fixed inset-x-0 bottom-[74px] md:bottom-6 z-30 pointer-events-none select-none overflow-x-clip pr-3 sm:pr-6 flex justify-end"
      aria-live="off"
    >
      <div className="relative w-[64px] h-[72px] sm:w-[80px] sm:h-[88px] flex items-end justify-center">
        {/* Botón Caja de Pallet con Mascota de Hamsco */}
        <button
          type="button"
          onClick={handleBackToTop}
          aria-label="Volver al inicio"
          title="Volver al inicio"
          style={{
            transform: `translate3d(${crateX}px, ${crateY}px, 0)`,
            transition:
              reducedMotion || phase === 'staging'
                ? 'none'
                : phase === 'entering'
                  ? 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'transform 420ms cubic-bezier(0.34, 1.4, 0.64, 1)',
          }}
          className="group pointer-events-auto relative flex flex-col items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-[var(--hamsco-blue-slate-text)] cursor-pointer"
        >
          <span className="pointer-events-none hidden sm:inline-block absolute -top-7 right-0 whitespace-nowrap px-2.5 py-1 rounded-md bg-[#2E2B28] text-white text-[11px] font-bold opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all shadow-sm">
            Volver al inicio
          </span>
          <div className="transition-transform duration-200 group-hover:-translate-y-1.5 drop-shadow-[0_10px_18px_rgba(46,43,40,0.28)]">
            <HamscoMascotCrateSvg className="w-[60px] h-[60px] sm:w-[78px] sm:h-[78px]" />
          </div>
        </button>

        {/* Montacargas que deja la caja en su posición y luego desaparece */}
        {showForklift ? (
          <div
            aria-hidden="true"
            style={{
              transform: `translate3d(${forkliftX}px, 4px, 0)`,
              opacity: forkliftOpacity,
              transition:
                phase === 'staging'
                  ? 'none'
                  : phase === 'entering'
                    ? 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : phase === 'dropping'
                      ? 'transform 340ms ease-out'
                      : 'transform 820ms cubic-bezier(0.4, 0, 0.2, 1), opacity 680ms ease-out',
            }}
            className="pointer-events-none absolute bottom-0 right-0 will-change-transform"
          >
            <HamscoForkliftSvg
              facing="left"
              forkLift={forkLift}
              wheelDeg={wheelDeg}
              className="w-24 h-[68px] sm:w-28 sm:h-20"
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
