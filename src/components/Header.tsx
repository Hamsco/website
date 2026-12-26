'use client'

import Link from 'next/link'
import { Menu, MessageCircle, Search, X } from 'lucide-react'
import React, { useState } from 'react'

import type { SiteSettingsData } from '@/lib/fallback-data'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { BrandLogo } from './BrandLogo'

interface HeaderProps {
  settings: SiteSettingsData
}

const NAV_LINKS = [
  { href: '/catalogo', label: 'Catálogo de lotes' },
  { href: '/como-comprar', label: 'Cómo comprar' },
  { href: '/preguntas-frecuentes', label: 'Preguntas frecuentes' },
  { href: '/cotizar', label: 'Cotizar' },
]

export function Header({ settings }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const waUrl = buildWhatsAppUrl({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[var(--hamsco-sand)]">
      {settings.announcementBar ? (
        <div className="bg-[var(--hamsco-amber-soft)] text-[var(--hamsco-ink-strong)] text-xs sm:text-sm py-2">
          <div className="hamsco-container flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center font-medium">
            <span>{settings.announcementBar}</span>
            <Link
              href="/catalogo"
              className="font-display underline decoration-[var(--hamsco-amber-deep)] underline-offset-2 text-[var(--hamsco-amber-deep)]"
            >
              Ver lotes activos →
            </Link>
          </div>
        </div>
      ) : null}

      <div className="hamsco-container flex items-center justify-between gap-4 py-2">
        <Link
          href="/"
          aria-label="Inicio — Hamsco Store México"
          className="inline-flex items-center focus-visible:rounded-lg"
        >
          <BrandLogo
            variant="original"
            customSrc={settings.logoLightUrl}
            height={52}
          />
        </Link>

        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-[var(--hamsco-ink)] hover:text-[var(--hamsco-amber-deep)] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/buscar"
            aria-label="Buscar en Hamsco"
            className="inline-flex items-center justify-center p-2.5 rounded-lg border border-[var(--hamsco-sand)] text-[var(--hamsco-ink-strong)] hover:border-[var(--hamsco-amber-deep)] hover:text-[var(--hamsco-amber-deep)] transition-colors"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hamsco-btn-whatsapp text-sm !py-2.5 !px-4"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Cotizar por WhatsApp</span>
          </a>
        </div>

        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center p-2.5 rounded-lg border border-[var(--hamsco-sand)] text-[var(--hamsco-ink-strong)]"
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="lg:hidden border-t border-[var(--hamsco-sand)] bg-[var(--hamsco-surface-warm)]">
          <nav
            aria-label="Navegación móvil"
            className="hamsco-container py-4 flex flex-col gap-3"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base font-semibold text-[var(--hamsco-ink-strong)] border-b border-[var(--hamsco-sand)]/60"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/buscar"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-base font-semibold text-[var(--hamsco-ink-strong)] border-b border-[var(--hamsco-sand)]/60 inline-flex items-center gap-2"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Buscar en el sitio</span>
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hamsco-btn-whatsapp mt-2 w-full"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Cotizar por WhatsApp</span>
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
