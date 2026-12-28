'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { HamscoLoader } from './HamscoLoader'

const MIN_LOADER_MS = 3000
const EXIT_DURATION_MS = 320
const ROUTE_SAFETY_TIMEOUT_MS = 10000

type LoaderStage = 'visible' | 'exiting' | 'gone'

/**
 * Muestra el loader oficial HAMSCO® durante un mínimo de 3 segundos
 * en cada carga inicial y en cada cambio de ruta interna, con salida suave
 * y failsafe CSS si JS no hidrata.
 */
export function SiteLoaderOverlay() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const routeKey = `${pathname}?${searchParams?.toString() ?? ''}`

  // 1. Splash inicial (en cada carga / recarga de página)
  const [splashStage, setSplashStage] = useState<LoaderStage>('visible')

  // 2. Loader de navegación interna entre rutas
  const [navStage, setNavStage] = useState<LoaderStage>('gone')
  const [navProgress, setNavProgress] = useState(false)

  const navStartRef = useRef<number>(0)
  const navExitTimerRef = useRef<number | null>(null)
  const navRemoveTimerRef = useRef<number | null>(null)
  const navSafetyTimerRef = useRef<number | null>(null)
  const lastRouteRef = useRef(routeKey)

  const clearNavTimers = () => {
    if (navExitTimerRef.current) {
      window.clearTimeout(navExitTimerRef.current)
      navExitTimerRef.current = null
    }
    if (navRemoveTimerRef.current) {
      window.clearTimeout(navRemoveTimerRef.current)
      navRemoveTimerRef.current = null
    }
    if (navSafetyTimerRef.current) {
      window.clearTimeout(navSafetyTimerRef.current)
      navSafetyTimerRef.current = null
    }
  }

  // Splash inicial: siempre visible al menos 3000ms
  useEffect(() => {
    const startTime = performance.now()
    let exitTimer: number | null = null
    let removeTimer: number | null = null
    let finished = false

    const finishSplash = () => {
      if (finished) return
      finished = true
      const elapsed = performance.now() - startTime
      const remaining = Math.max(0, MIN_LOADER_MS - elapsed)

      exitTimer = window.setTimeout(() => {
        setSplashStage('exiting')
        removeTimer = window.setTimeout(() => {
          setSplashStage('gone')
        }, EXIT_DURATION_MS)
      }, remaining)
    }

    if (document.readyState === 'complete') {
      finishSplash()
    } else {
      window.addEventListener('load', finishSplash, { once: true })
      const fallbackTimer = window.setTimeout(finishSplash, 3500)
      return () => {
        window.removeEventListener('load', finishSplash)
        window.clearTimeout(fallbackTimer)
        if (exitTimer) window.clearTimeout(exitTimer)
        if (removeTimer) window.clearTimeout(removeTimer)
      }
    }

    return () => {
      if (exitTimer) window.clearTimeout(exitTimer)
      if (removeTimer) window.clearTimeout(removeTimer)
    }
  }, [])

  // Detectar clics en enlaces internos para activar loader de 3s
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      if (anchor.target && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return

      const rawHref = anchor.getAttribute('href')
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:')
      ) {
        return
      }

      let nextUrl: URL
      try {
        nextUrl = new URL(anchor.href, window.location.href)
      } catch {
        return
      }

      if (nextUrl.origin !== window.location.origin) return
      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return
      }

      clearNavTimers()
      navStartRef.current = performance.now()
      setNavProgress(true)
      setNavStage('visible')

      navSafetyTimerRef.current = window.setTimeout(() => {
        setNavStage('exiting')
        navRemoveTimerRef.current = window.setTimeout(() => {
          setNavProgress(false)
          setNavStage('gone')
        }, EXIT_DURATION_MS)
      }, ROUTE_SAFETY_TIMEOUT_MS)
    }

    document.addEventListener('click', handleClick, true)
    return () => {
      document.removeEventListener('click', handleClick, true)
      clearNavTimers()
    }
  }, [])

  // Al completarse el cambio de ruta (clic, back/forward o router.push), garantizar 3000ms
  useEffect(() => {
    if (lastRouteRef.current !== routeKey) {
      lastRouteRef.current = routeKey

      clearNavTimers()
      const alreadyActive = navStage === 'visible' || navProgress
      const elapsed =
        alreadyActive && navStartRef.current ? performance.now() - navStartRef.current : 0
      const remaining = Math.max(0, MIN_LOADER_MS - elapsed)

      if (!alreadyActive) {
        navStartRef.current = performance.now()
        setNavProgress(true)
        setNavStage('visible')
      }

      navExitTimerRef.current = window.setTimeout(() => {
        setNavStage('exiting')
        navRemoveTimerRef.current = window.setTimeout(() => {
          setNavProgress(false)
          setNavStage('gone')
        }, EXIT_DURATION_MS)
      }, remaining)
    }
  }, [routeKey, navStage, navProgress])

  return (
    <>
      {/* Barra superior delgada durante transiciones de ruta */}
      {navProgress ? (
        <div
          aria-hidden="true"
          className="fixed top-0 inset-x-0 z-[70] h-[3px] pointer-events-none bg-[var(--hamsco-amber-soft)]/40 overflow-hidden"
        >
          <div
            className="hamsco-top-progress-bar h-full w-full origin-left"
            style={{
              background: 'linear-gradient(90deg, #FBA904 0%, #B45404 55%, #587CB4 100%)',
            }}
          />
        </div>
      ) : null}

      {/* Splash inicial (3 segundos garantizados en cada carga) */}
      {splashStage !== 'gone' ? (
        <div
          data-hamsco-loader="splash"
          className={`hamsco-splash-shell fixed inset-0 z-[65] bg-[var(--hamsco-canvas)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            splashStage === 'exiting'
              ? 'opacity-0 scale-[1.015] pointer-events-none'
              : 'opacity-100 scale-100'
          }`}
          aria-hidden={splashStage === 'exiting' || undefined}
        >
          <HamscoLoader
            variant="fullscreen"
            label="Cargando HAMSCO…"
            sublabel="Pallets de liquidación y mayoreo en México"
          />
        </div>
      ) : null}

      {/* Loader de transición entre rutas (3 segundos garantizados cada vez) */}
      {navStage !== 'gone' && splashStage === 'gone' ? (
        <div
          data-hamsco-loader="route-overlay"
          className={`fixed inset-0 z-[60] bg-[var(--hamsco-canvas)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            navStage === 'exiting'
              ? 'opacity-0 scale-[1.015] pointer-events-none'
              : 'opacity-100 scale-100'
          }`}
          aria-hidden={navStage === 'exiting' || undefined}
        >
          <HamscoLoader
            variant="fullscreen"
            label="Cargando HAMSCO…"
            sublabel="Pallets de liquidación y mayoreo en México"
          />
        </div>
      ) : null}
    </>
  )
}
