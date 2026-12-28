'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Clock, MapPin, MessageCircle, Package, Phone, Send, X } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'

import type { SiteSettingsData } from '@/lib/fallback-data'
import {
  buildWhatsAppUrlOrNull,
  isConfiguredAddress,
  isConfiguredHours,
  isConfiguredPhoneDisplay,
} from '@/lib/whatsapp'

interface MobileDockBarProps {
  settings: SiteSettingsData
}

/**
 * Barra inferior fija exclusiva para móvil (<768px):
 * Se oculta en /cotizar y cuando #cotizar, #cierre-hamsco o <footer> están visibles
 * para no tapar el formulario ni el banner de cierre.
 */
export function MobileDockBar({ settings }: MobileDockBarProps) {
  const pathname = usePathname()
  const [locationOpen, setLocationOpen] = useState(false)
  const [hiddenBySection, setHiddenBySection] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  const isOnQuoteRoute = pathname === '/cotizar'

  const waUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })
  const hasAddress = isConfiguredAddress(settings.warehouseAddress)
  const hasHours = isConfiguredHours(settings.businessHours)
  const hasPhone = isConfiguredPhoneDisplay(settings.phoneDisplay)
  const hasLocationDetails = hasAddress || hasHours || hasPhone

  useEffect(() => {
    if (isOnQuoteRoute) {
      setHiddenBySection(true)
      return
    }
    if (typeof IntersectionObserver === 'undefined') {
      setHiddenBySection(false)
      return
    }

    const targets = [
      document.getElementById('cotizar'),
      document.getElementById('cierre-hamsco'),
      document.querySelector('footer'),
    ].filter((el): el is HTMLElement => el !== null)

    if (targets.length === 0) {
      setHiddenBySection(false)
      return
    }

    const visibleMap = new Map<Element, boolean>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleMap.set(entry.target, entry.isIntersecting)
        }
        const anyVisible = Array.from(visibleMap.values()).some(Boolean)
        setHiddenBySection(anyVisible)
      },
      { threshold: 0.05 },
    )

    for (const el of targets) observer.observe(el)
    return () => observer.disconnect()
  }, [pathname, isOnQuoteRoute])

  useEffect(() => {
    if (!locationOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const dialogEl = dialogRef.current
    const focusables = dialogEl
      ? Array.from(
          dialogEl.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        )
      : []
    focusables[0]?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLocationOpen(false)
        triggerRef.current?.focus()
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
  }, [locationOpen])

  function closeModal() {
    setLocationOpen(false)
    triggerRef.current?.focus()
  }

  if (isOnQuoteRoute || hiddenBySection) {
    return null
  }

  return (
    <>
      {locationOpen && hasLocationDetails ? (
        <div
          className="md:hidden fixed inset-0 z-50 bg-[#2E2B28]/50 flex items-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-location-title"
          onClick={closeModal}
        >
          <div
            ref={dialogRef}
            className="w-full bg-[var(--hamsco-surface)] rounded-t-2xl border-t border-[var(--hamsco-sand)] p-5 pb-7 space-y-4"
            style={{ boxShadow: 'var(--shadow-dock)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="mobile-location-title" className="!text-lg">
                  Ubicación Hamsco México
                </h2>
                <p className="text-xs text-[var(--hamsco-ink-muted)] mt-0.5">
                  Almacén y atención comercial
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar ubicación"
                onClick={closeModal}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-[#8E827A] text-[var(--hamsco-ink-strong)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[var(--hamsco-ink)]">
              {hasAddress ? (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 mt-0.5 text-[var(--hamsco-blue-slate-text)] shrink-0" />
                  <span>{settings.warehouseAddress}</span>
                </div>
              ) : null}
              {hasHours ? (
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber-deep)] shrink-0" />
                  <span>{settings.businessHours}</span>
                </div>
              ) : null}
              {hasPhone ? (
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber-deep)] shrink-0" />
                  <span className="tabular-nums">{settings.phoneDisplay}</span>
                </div>
              ) : null}
            </div>

            <div className="flex gap-2.5 pt-1">
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hamsco-btn-whatsapp flex-1 text-xs min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Agendar visita</span>
                </a>
              ) : null}
              <Link
                href="/cotizar"
                onClick={() => setLocationOpen(false)}
                className={
                  waUrl
                    ? 'hamsco-btn-outline text-xs min-h-[44px] !px-4'
                    : 'hamsco-btn-primary flex-1 text-xs min-h-[44px]'
                }
              >
                Cotizar envío
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <div
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[var(--hamsco-sand)] px-3 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
        style={{ boxShadow: 'var(--shadow-dock)' }}
      >
        <div className="flex items-center gap-2">
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hamsco-btn-whatsapp flex-1 min-h-[44px] !py-2.5 !px-3 text-xs whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Cotizar por WhatsApp</span>
            </a>
          ) : (
            <Link
              href="/cotizar"
              className="hamsco-btn-primary flex-1 min-h-[44px] !py-2.5 !px-3 text-xs whitespace-nowrap"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Solicitar cotización</span>
            </Link>
          )}

          {hasLocationDetails ? (
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setLocationOpen(true)}
              className="hamsco-btn-slate min-h-[44px] !py-2.5 !px-3.5 text-xs whitespace-nowrap shrink-0"
            >
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ubicación</span>
            </button>
          ) : (
            <Link
              href="/catalogo"
              className="hamsco-btn-outline min-h-[44px] !py-2.5 !px-3.5 text-xs whitespace-nowrap shrink-0"
            >
              <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Catálogo</span>
            </Link>
          )}
        </div>
      </div>
    </>
  )
}
