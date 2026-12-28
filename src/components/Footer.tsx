'use client'

import { ConsentDialogLink } from 'c15t/next'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react'
import React from 'react'

import type { HomePageData, SiteSettingsData } from '@/lib/fallback-data'
import { MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import {
  buildWhatsAppUrlOrNull,
  isConfiguredAddress,
  isConfiguredHours,
  isConfiguredPhoneDisplay,
  isConfiguredSocialUrl,
} from '@/lib/whatsapp'
import { BrandLogo } from './BrandLogo'
import { SocialBrandIcon } from './home/SocialBrandIcon'

interface FooterProps {
  settings: SiteSettingsData
  closingBanner?: HomePageData['closingBanner']
}

export function Footer({ settings, closingBanner }: FooterProps) {
  const pathname = usePathname()
  const year = new Date().getFullYear()
  const verifiedSocialLinks = settings.socialLinks.filter((s) => isConfiguredSocialUrl(s.url))
  const hasPhone = isConfiguredPhoneDisplay(settings.phoneDisplay)
  const hasAddress = isConfiguredAddress(settings.warehouseAddress)
  const hasHours = isConfiguredHours(settings.businessHours)
  const isBoxPage =
    pathname === '/' ||
    pathname === '/catalogo' ||
    pathname === '/servicios' ||
    Boolean(pathname?.startsWith('/servicios/')) ||
    pathname === '/como-comprar' ||
    pathname === '/preguntas-frecuentes' ||
    pathname === '/cotizar'
  const isQuotePage = pathname === '/cotizar'

  const waUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })

  const ctaTitle = closingBanner?.title || '¿Listo para surtir tu negocio con respaldo CFDI?'
  const ctaDescription =
    closingBanner?.description ||
    'Compártenos tu código postal y presupuesto. Te enviamos lotes vigentes y flete exacto.'
  const ctaLabel = closingBanner?.ctaLabel || 'Solicitar cotización'

  return (
    <footer
      id="cierre-hamsco"
      data-hamsco-box-section={isBoxPage ? 'true' : undefined}
      className={`relative z-10 hamsco-navy-surface text-white border-t border-white/15 ${
        isBoxPage
          ? 'lg:min-h-[calc(100svh-var(--hamsco-header-h))] flex flex-col justify-between pb-24 md:pb-0'
          : isQuotePage
            ? 'pb-0'
            : 'pb-24 md:pb-0'
      }`}
    >
      <div
        className={`hamsco-container flex-1 flex flex-col justify-between ${
          isBoxPage ? 'py-8 sm:py-10 lg:py-10 gap-8 lg:gap-6' : 'py-12 md:py-14 gap-10'
        }`}
      >
        {/* Parte superior integrada en el footer: Banner de cierre + mascota + logo original a color */}
        <div className="pb-6 lg:pb-7 border-b border-white/20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shrink-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 max-w-3xl">
            <div className="w-32 sm:w-40 aspect-[4/3] shrink-0 rounded-2xl overflow-hidden bg-[var(--hamsco-surface-warm)] border border-white/25 shadow-md">
              <img
                src={MASCOT_ILLUSTRATIONS.cierre.url}
                alt={MASCOT_ILLUSTRATIONS.cierre.alt}
                width={MASCOT_ILLUSTRATIONS.cierre.width}
                height={MASCOT_ILLUSTRATIONS.cierre.height}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-2.5">
              <Link
                href="/"
                aria-label="Inicio — Hamsco Store México"
                className="inline-flex items-center rounded-xl bg-white px-3 py-1 shadow-sm"
              >
                <BrandLogo
                  variant="original"
                  customSrc={settings.logoLightUrl}
                  height={44}
                  decorative
                />
              </Link>
              <h2 className="!text-white !text-[clamp(1.25rem,2.1vw,1.85rem)] !leading-tight">
                {ctaTitle}
              </h2>
              <p className="text-white/85 text-xs sm:text-sm leading-relaxed max-w-xl">
                {ctaDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full sm:w-auto">
            {waUrl ? (
              <>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hamsco-btn-whatsapp min-h-[44px] text-xs sm:text-sm"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{ctaLabel}</span>
                </a>
                <Link
                  href="/cotizar"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[var(--radius-sm)] border border-white/65 text-white font-semibold text-xs sm:text-sm hover:bg-white/10 transition-colors"
                >
                  <span>Ir al cotizador</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <>
                <Link href="/cotizar" className="hamsco-btn-primary min-h-[44px] text-xs sm:text-sm">
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{ctaLabel}</span>
                </Link>
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[var(--radius-sm)] border border-white/65 text-white font-semibold text-xs sm:text-sm hover:bg-white/10 transition-colors"
                >
                  <span>Ver catálogo</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Directorio estructurado en 4 columnas sobre el fondo azul corporativo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-8 my-auto py-4">
          <div>
            <h3 className="!text-xs uppercase tracking-wider !text-[var(--hamsco-amber-soft)] mb-3">
              Catálogo y modalidades
            </h3>
            <ul className="space-y-1.5 text-sm text-white/85">
              <li>
                <Link
                  href="/catalogo"
                  className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Catálogo de lotes activos
                </Link>
              </li>
              <li>
                <Link
                  href="/servicios"
                  className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Servicios y modalidades
                </Link>
              </li>
              <li>
                <Link
                  href="/como-comprar"
                  className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Cómo comprar y envíos
                </Link>
              </li>
              <li>
                <Link
                  href="/preguntas-frecuentes"
                  className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Preguntas frecuentes
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="!text-xs uppercase tracking-wider !text-[var(--hamsco-amber-soft)] mb-3">
              Orígenes y formatos
            </h3>
            <ul className="space-y-1.5 text-sm text-white/85">
              <li>
                <Link
                  href="/catalogo?origen=costco"
                  className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Pallets Origen Costco
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogo?origen=amazon"
                  className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Lotes Origen Amazon
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogo?origen=walmart"
                  className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Pallets Origen Walmart
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogo?modalidad=menudeo"
                  className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Cajas Menudeo y Emprendedores
                </Link>
              </li>
            </ul>
          </div>

          <div id="ubicacion" className="scroll-mt-24">
            <h3 className="!text-xs uppercase tracking-wider !text-[var(--hamsco-amber-soft)] mb-3">
              Atención comercial
            </h3>
            <ul className="space-y-2 text-sm text-white/85">
              {hasPhone ? (
                <li className="flex items-start gap-2">
                  <Phone className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber-soft)] shrink-0" />
                  <span className="tabular-nums">{settings.phoneDisplay}</span>
                </li>
              ) : null}
              {settings.email ? (
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[var(--hamsco-amber-soft)] shrink-0" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex items-center min-h-[32px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
              {hasAddress ? (
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber-soft)] shrink-0" />
                  <span>{settings.warehouseAddress}</span>
                </li>
              ) : null}
              {hasHours ? (
                <li className="flex items-start gap-2">
                  <Clock className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber-soft)] shrink-0" />
                  <span>{settings.businessHours}</span>
                </li>
              ) : null}
              <li>
                <Link
                  href="/cotizar"
                  className="inline-flex items-center gap-1.5 min-h-[34px] font-semibold text-[var(--hamsco-amber-soft)] hover:underline"
                >
                  <span>Cotizar envío a tu CP</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div>
              <h3 className="!text-xs uppercase tracking-wider !text-[var(--hamsco-amber-soft)] mb-3">
                Legal y redes
              </h3>
              <ul className="space-y-1.5 text-sm text-white/85">
                <li>
                  <Link
                    href="/legal/privacidad"
                    className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                  >
                    Política de Privacidad
                  </Link>
                </li>
                <li>
                  <Link
                    href="/legal/terminos-y-condiciones"
                    className="inline-flex items-center min-h-[34px] hover:text-[var(--hamsco-amber-soft)] transition-colors"
                  >
                    Términos y Condiciones
                  </Link>
                </li>
                <li>
                  <ConsentDialogLink className="inline-flex items-center min-h-[34px] text-left text-white/85 hover:text-[var(--hamsco-amber-soft)] transition-colors cursor-pointer">
                    Preferencias de cookies
                  </ConsentDialogLink>
                </li>
              </ul>

              {verifiedSocialLinks.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-3">
                  {verifiedSocialLinks.map((social) => (
                    <a
                      key={`${social.platform}-${social.url}`}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.platform}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-white/10 border border-white/25 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                    >
                      <SocialBrandIcon
                        platformSlug={social.platformSlug}
                        className="w-4 h-4 text-[var(--hamsco-amber-soft)]"
                      />
                      <span>{social.platform}</span>
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            <p className="hidden lg:block text-xs text-white/75 leading-relaxed">
              {settings.tagline}
            </p>
          </div>
        </div>

        {/* Pie legal */}
        <div className="pt-4 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/80 shrink-0">
          <p>
            © {year} {settings.brandName}. Todos los derechos reservados.
          </p>
          <p className="text-center sm:text-right">
            Costco, Amazon y Walmart son marcas registradas de sus respectivos titulares; se
            mencionan únicamente para indicar el origen comercial de los saldos.
          </p>
        </div>
      </div>
    </footer>
  )
}
