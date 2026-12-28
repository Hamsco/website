'use client'

import React, { useEffect, useRef } from 'react'

import { BackToTopForkliftButton } from './BackToTopForkliftButton'

export interface BoxNavigateDetail {
  direction: 'prev' | 'next'
  sourceEl: HTMLElement
}

export function dispatchBoxNavigate(sourceEl: HTMLElement, direction: 'prev' | 'next') {
  window.dispatchEvent(
    new CustomEvent<BoxNavigateDetail>('hamsco:box-navigate', {
      detail: { direction, sourceEl },
    }),
  )
}

/**
 * Contenedor global de secciones con coreografía anti-rebote:
 * - Preserva 100% el scroll nativo del navegador (sin secuestro de `wheel` ni `touchmove`,
 *   evitando rebotes por inercia de trackpad y secciones trabadas).
 * - Sincroniza `data-box-state` con banda de histéresis para evitar parpadeos en los bordes.
 * - Permite navegación programática limpia (`hamsco:box-navigate`) cancelable inmediatamente
 *   cuando el usuario toma el control del scroll.
 */
export function HomeScrollShell({ children }: { children: React.ReactNode }) {
  const navCooldownRef = useRef(0)

  useEffect(() => {
    document.documentElement.classList.add('hamsco-home-snap')

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const getBoxSections = (): HTMLElement[] =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-hamsco-box-section="true"]')).filter(
        (el) => el.offsetHeight > 40,
      )

    const getHeaderOffset = () =>
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--hamsco-header-h'),
      ) || 84

    const scrollToBoxSection = (target: HTMLElement, index: number) => {
      const headerH = getHeaderOffset()
      const isTopHomeHero = index === 0 && target.dataset.hamscoCover === 'true'
      const rawTop = target.getBoundingClientRect().top + window.scrollY
      const destY = isTopHomeHero ? 0 : Math.max(0, Math.round(rawTop - headerH))

      navCooldownRef.current = performance.now() + 450
      window.scrollTo({
        top: destY,
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    }

    const navigateFrom = (sourceEl: HTMLElement, direction: 'prev' | 'next') => {
      const now = performance.now()
      if (now < navCooldownRef.current) return false

      const sections = getBoxSections()
      const idx = sections.indexOf(sourceEl)
      if (idx === -1) return false

      const nextIdx = direction === 'next' ? idx + 1 : idx - 1
      const target = sections[nextIdx]
      if (!target) return false

      scrollToBoxSection(target, nextIdx)
      return true
    }

    // Banda de histéresis (±48px) para impedir rebote visual en los límites de cada sección
    const HYSTERESIS_PX = 48

    const syncBoxStates = () => {
      const sections = getBoxSections()
      const headerH = getHeaderOffset()
      const viewMid = headerH + (window.innerHeight - headerH) * 0.45

      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect()
        const current = sec.dataset.boxState

        if (current === 'active') {
          if (rect.bottom < viewMid - HYSTERESIS_PX) {
            sec.dataset.boxState = 'above'
          } else if (rect.top > viewMid + HYSTERESIS_PX) {
            sec.dataset.boxState = 'below'
          }
          return
        }

        if (rect.top <= viewMid && rect.bottom >= viewMid) {
          sec.dataset.boxState = 'active'
        } else if (rect.bottom < viewMid) {
          sec.dataset.boxState = 'above'
        } else {
          sec.dataset.boxState = 'below'
        }
      })
    }

    syncBoxStates()

    let rafId = 0
    const onScrollOrResize = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        syncBoxStates()
      })
    }

    // Si el usuario vuelve a hacer scroll manualmente, libera cualquier enfriamiento de navegación
    const releaseNavCooldown = () => {
      navCooldownRef.current = 0
    }

    const onCustomNavigate = (ev: Event) => {
      const detail = (ev as CustomEvent<BoxNavigateDetail>).detail
      if (!detail?.sourceEl) return
      navigateFrom(detail.sourceEl, detail.direction)
    }

    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    window.addEventListener('wheel', releaseNavCooldown, { passive: true })
    window.addEventListener('touchstart', releaseNavCooldown, { passive: true })
    window.addEventListener('hamsco:box-navigate', onCustomNavigate)

    return () => {
      document.documentElement.classList.remove('hamsco-home-snap')
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('wheel', releaseNavCooldown)
      window.removeEventListener('touchstart', releaseNavCooldown)
      window.removeEventListener('hamsco:box-navigate', onCustomNavigate)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="relative">
      {children}
      <BackToTopForkliftButton />
    </div>
  )
}
