'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, MessageCircle, Search, Send, X } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'

import type { SiteSettingsData } from '@/lib/fallback-data'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'
import { BrandLogo } from './BrandLogo'

interface HeaderProps {
  settings: SiteSettingsData
}

const NAV_LINKS = [
  { href: '/catalogo', label: 'Catálogo', shortLabel: 'Catálogo' },
  { href: '/servicios', label: 'Servicios', shortLabel: 'Servicios' },
  { href: '/como-comprar', label: 'Cómo comprar', shortLabel: 'Cómo comprar' },
  { href: '/preguntas-frecuentes', label: 'Preguntas frecuentes', shortLabel: 'Preguntas' },
]

const REVEAL_SHOW_VH = 0.45
const REVEAL_HIDE_VH = 0.28
const LOGO_WALK_SPAN_VH = 0.75

/**
 * Botón "Cotizar" con estética de caja de cartón de envío (solapas superiores + cinta).
 */
function QuoteBoxButton({
  href = '/cotizar',
  onClick,
  fullWidth = false,
}: {
  href?: string
  onClick?: () => void
  fullWidth?: boolean
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group relative inline-flex flex-col items-center justify-center focus-visible:rounded-lg ${
        fullWidth ? 'w-full' : 'shrink-0'
      }`}
    >
      {/* Solapas superiores de caja de envío */}
      <span
        aria-hidden="true"
        className={`grid grid-cols-2 gap-1 px-1.5 ${fullWidth ? 'w-28' : 'w-[84%]'}`}
      >
        <span className="block h-1.5 rounded-t-[2px] border border-b-0 border-[#7A4F24] bg-[#D1A16B] transition-transform duration-200 origin-bottom-left group-hover:-rotate-12 group-hover:-translate-y-0.5" />
        <span className="block h-1.5 rounded-t-[2px] border border-b-0 border-[#7A4F24] bg-[#C49159] transition-transform duration-200 origin-bottom-right group-hover:rotate-12 group-hover:-translate-y-0.5" />
      </span>

      {/* Cuerpo de caja de cartón corrugado */}
      <span
        className={`hamsco-cardboard relative inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-1.5 rounded-b-lg rounded-t-[3px] border-2 border-[#7A4F24] shadow-[0_6px_12px_-6px_rgba(46,43,40,0.45)] transition-transform duration-200 group-hover:-translate-y-0.5 ${
          fullWidth ? 'w-full py-2.5' : ''
        }`}
      >
        {/* Cinta de empaque superior */}
        <span
          aria-hidden="true"
          className="hamsco-packing-tape absolute top-0 left-1/2 -translate-x-1/2 w-7 h-2.5 opacity-95"
        />
        {/* Etiqueta impresa blanca con texto Cotizar */}
        <span className="relative z-10 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#FFFDF9] border border-[#8C5D2D]/60 text-xs lg:text-[13px] font-display text-[var(--hamsco-ink-strong)] leading-none">
          <span>Cotizar</span>
        </span>
        <span
          aria-hidden="true"
          className="relative z-10 text-[9px] font-black text-[#5A3614] leading-none tracking-tighter"
        >
          ↑↑
        </span>
      </span>
    </Link>
  )
}

export function Header({ settings }: HeaderProps) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [navbarMounted, setNavbarMounted] = useState(!isHome)
  const [navbarVisible, setNavbarVisible] = useState(!isHome)
  const [logoProgress, setLogoProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const unmountTimerRef = useRef<number | null>(null)
  const mountedRef = useRef<boolean>(!isHome)
  const visibleRef = useRef<boolean>(!isHome)
  const lastProgressRef = useRef<number>(0)

  const waUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncReduced = () => setReducedMotion(mq.matches)
    syncReduced()
    mq.addEventListener('change', syncReduced)
    return () => mq.removeEventListener('change', syncReduced)
  }, [])

  // Animación del header en TODAS las páginas:
  // - En Home: aparece al bajar de portada y el hámster rueda sincronizado con el scroll.
  // - En todas las demás páginas: entra animado con el carrito rodando al cargar/cambiar ruta.
  useEffect(() => {
    if (unmountTimerRef.current) {
      window.clearTimeout(unmountTimerRef.current)
      unmountTimerRef.current = null
    }

    if (!isHome) {
      mountedRef.current = true
      visibleRef.current = true
      setNavbarMounted(true)
      setNavbarVisible(true)
      setDrawerOpen(false)

      const onScrollShadow = () => setScrolled(window.scrollY > 12)
      onScrollShadow()
      window.addEventListener('scroll', onScrollShadow, { passive: true })

      if (reducedMotion) {
        lastProgressRef.current = 1
        setLogoProgress(1)
        return () => window.removeEventListener('scroll', onScrollShadow)
      }

      // Animación fluida del carrito HAMSCO rodando al entrar a cualquier página
      let animRaf = 0
      const startTime = performance.now()
      const duration = 1050
      lastProgressRef.current = 0
      setLogoProgress(0)

      const step = (now: number) => {
        const t = Math.max(0, Math.min(1, (now - startTime) / duration))
        lastProgressRef.current = t
        setLogoProgress(t)
        if (t < 1) {
          animRaf = window.requestAnimationFrame(step)
        }
      }
      animRaf = window.requestAnimationFrame(step)

      return () => {
        window.removeEventListener('scroll', onScrollShadow)
        if (animRaf) window.cancelAnimationFrame(animRaf)
      }
    }

    let rafId = 0
    let enterRaf1 = 0
    let enterRaf2 = 0

    const cancelEnterRafs = () => {
      if (enterRaf1) {
        window.cancelAnimationFrame(enterRaf1)
        enterRaf1 = 0
      }
      if (enterRaf2) {
        window.cancelAnimationFrame(enterRaf2)
        enterRaf2 = 0
      }
    }

    const syncScroll = () => {
      rafId = 0
      const vh = window.innerHeight || 800
      const showThreshold = vh * REVEAL_SHOW_VH
      const hideThreshold = vh * REVEAL_HIDE_VH
      const walkSpan = Math.max(360, vh * LOGO_WALK_SPAN_VH)
      const y = window.scrollY
      // Histéresis entre showThreshold y hideThreshold para evitar rebote del navbar en el borde
      const shouldShow = visibleRef.current ? y > hideThreshold : y > showThreshold
      setScrolled(shouldShow)

      if (shouldShow) {
        if (unmountTimerRef.current) {
          window.clearTimeout(unmountTimerRef.current)
          unmountTimerRef.current = null
        }

        if (!mountedRef.current) {
          mountedRef.current = true
          setNavbarMounted(true)
        }

        if (!visibleRef.current) {
          cancelEnterRafs()
          enterRaf1 = window.requestAnimationFrame(() => {
            enterRaf1 = 0
            enterRaf2 = window.requestAnimationFrame(() => {
              enterRaf2 = 0
              visibleRef.current = true
              setNavbarVisible(true)
            })
          })
        }

        const rawProgress = Math.max(0, Math.min(1, (y - hideThreshold) / walkSpan))
        if (
          Math.abs(rawProgress - lastProgressRef.current) > 0.002 ||
          rawProgress === 0 ||
          rawProgress === 1
        ) {
          lastProgressRef.current = rawProgress
          setLogoProgress(rawProgress)
        }
      } else {
        cancelEnterRafs()
        if (visibleRef.current) {
          visibleRef.current = false
          setNavbarVisible(false)
        }
        setDrawerOpen(false)
        if (lastProgressRef.current !== 0) {
          lastProgressRef.current = 0
          setLogoProgress(0)
        }
        if (mountedRef.current && !unmountTimerRef.current) {
          unmountTimerRef.current = window.setTimeout(() => {
            unmountTimerRef.current = null
            mountedRef.current = false
            setNavbarMounted(false)
          }, 240)
        }
      }
    }

    const onScrollOrResize = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(syncScroll)
    }

    syncScroll()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      if (rafId) window.cancelAnimationFrame(rafId)
      cancelEnterRafs()
      if (unmountTimerRef.current) {
        window.clearTimeout(unmountTimerRef.current)
        unmountTimerRef.current = null
      }
    }
  }, [isHome, pathname, reducedMotion])

  useEffect(() => {
    if (!drawerOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const drawerEl = drawerRef.current
    const focusables = drawerEl
      ? Array.from(
          drawerEl.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        )
      : []
    focusables[0]?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false)
        menuButtonRef.current?.focus()
        return
      }
      if (e.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    let lastH = 0
    const syncHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height)
      if (h > 48 && Math.abs(h - lastH) >= 2) {
        lastH = h
        document.documentElement.style.setProperty('--hamsco-header-h', `${h}px`)
      }
    }
    syncHeight()
    const ro = new ResizeObserver(syncHeight)
    ro.observe(el)
    return () => ro.disconnect()
  }, [navbarMounted, isHome])

  function closeDrawer() {
    setDrawerOpen(false)
    menuButtonRef.current?.focus()
  }

  if (isHome && !navbarMounted) {
    return null
  }

  return (
    <>
      {drawerOpen ? (
        <div
          className="md:hidden fixed inset-0 z-40 bg-[#2E2B28]/45"
          aria-hidden="true"
          onClick={closeDrawer}
        />
      ) : null}

      <header
        ref={headerRef}
        data-hamsco-navbar={isHome ? 'scroll-reveal' : 'sticky-animated'}
        className={`${
          isHome
            ? `fixed top-0 inset-x-0 overflow-x-clip transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[0_6px_20px_-4px_rgba(62,58,54,0.09)] ${
                navbarVisible
                  ? 'translate-y-0 opacity-100'
                  : '-translate-y-full opacity-0 pointer-events-none'
              }`
            : `sticky top-0 overflow-x-clip transition-shadow duration-300 ${
                scrolled ? 'shadow-[0_6px_20px_-4px_rgba(62,58,54,0.1)]' : ''
              }`
        } bg-white border-b border-[var(--hamsco-sand)] ${drawerOpen ? 'z-50' : 'z-40'}`}
      >
        <div className="hamsco-container flex items-center justify-between gap-3 py-1">
          {/* Logo animado en TODAS las páginas */}
          <Link
            href="/"
            aria-label="Inicio — Hamsco Store México"
            className="relative z-10 inline-flex items-center shrink-0 focus-visible:rounded-lg overflow-visible"
          >
            <BrandLogo
              variant="original"
              customSrc={settings.logoLightUrl}
              height={66}
              decorative
              scrollProgress={logoProgress}
              reducedMotion={reducedMotion}
              className="[&_svg]:h-[50px] sm:[&_svg]:h-[58px] lg:[&_svg]:h-[68px] [&_img]:h-[50px] sm:[&_img]:h-[58px] lg:[&_img]:h-[68px]"
            />
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-4 lg:gap-6 whitespace-nowrap"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== '/' && pathname?.startsWith(`${link.href}/`))
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center min-h-[44px] text-xs lg:text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-[var(--hamsco-amber-deep)] underline underline-offset-4 decoration-2'
                      : 'text-[var(--hamsco-ink-strong)] hover:text-[var(--hamsco-amber-deep)]'
                  }`}
                >
                  <span className="lg:hidden">{link.shortLabel}</span>
                  <span className="hidden lg:inline">{link.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Acciones: Buscar + Botón Cotizar estilo caja de envío */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              href="/buscar"
              aria-label="Buscar pallets y categorías"
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-[var(--radius-sm)] border border-[#8E827A] bg-[var(--hamsco-surface-warm)] text-xs font-semibold text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] hover:text-[var(--hamsco-amber-deep)] transition-colors"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Buscar</span>
            </Link>
            <QuoteBoxButton />
          </div>

          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              ref={menuButtonRef}
              type="button"
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-sm)] border border-[#8E827A] bg-[var(--hamsco-surface-warm)] text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] transition-colors"
              aria-label={drawerOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {drawerOpen ? (
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación móvil"
            className="md:hidden relative z-50 border-t border-[var(--hamsco-sand)] bg-[var(--hamsco-canvas)] shadow-lg"
          >
            <nav
              aria-label="Navegación móvil"
              className="hamsco-container py-4 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between pb-2 mb-1 border-b border-[var(--hamsco-sand)]/60">
                <span className="text-xs font-semibold text-[var(--hamsco-ink-muted)]">
                  Navegación
                </span>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Cerrar menú móvil"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-[#8E827A] text-[var(--hamsco-ink-strong)] bg-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {NAV_LINKS.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href !== '/' && pathname?.startsWith(`${link.href}/`))
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setDrawerOpen(false)}
                    className={`py-3 px-3 min-h-[44px] rounded-lg text-base font-semibold border-b border-[var(--hamsco-sand)]/50 transition-colors ${
                      isActive
                        ? 'bg-white text-[var(--hamsco-amber-deep)]'
                        : 'text-[var(--hamsco-ink-strong)] hover:bg-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
              <Link
                href="/buscar"
                onClick={() => setDrawerOpen(false)}
                className="py-3 px-3 min-h-[44px] rounded-lg text-base font-semibold text-[var(--hamsco-ink-strong)] hover:bg-white border-b border-[var(--hamsco-sand)]/50 inline-flex items-center gap-2 transition-colors"
              >
                <Search className="w-4 h-4 text-[var(--hamsco-amber-deep)]" aria-hidden="true" />
                <span>Buscar pallets o categorías</span>
              </Link>
              <div className="pt-2">
                <QuoteBoxButton onClick={() => setDrawerOpen(false)} fullWidth />
              </div>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setDrawerOpen(false)}
                  className="hamsco-btn-whatsapp mt-2 w-full min-h-[46px]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Cotizar por WhatsApp</span>
                </a>
              ) : (
                <Link
                  href="/cotizar"
                  onClick={() => setDrawerOpen(false)}
                  className="hamsco-btn-primary mt-2 w-full min-h-[46px]"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Solicitar cotización</span>
                </Link>
              )}
            </nav>
          </div>
        ) : null}
      </header>
    </>
  )
}
