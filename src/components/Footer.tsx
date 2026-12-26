import Link from 'next/link'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import React from 'react'

import type { SiteSettingsData } from '@/lib/fallback-data'
import { BrandLogo } from './BrandLogo'

interface FooterProps {
  settings: SiteSettingsData
}

export function Footer({ settings }: FooterProps) {
  const year = new Date().getFullYear()

  return (
    <footer className="hamsco-navy-surface">
      <div className="hamsco-container py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link href="/" aria-label="Inicio — Hamsco Store México" className="inline-block">
              <BrandLogo
                variant="negative"
                customSrc={settings.logoNegativeUrl}
                height={52}
              />
            </Link>
            <p className="text-sm text-white/80 leading-relaxed max-w-xs">
              {settings.tagline}
            </p>
            {settings.socialLinks.length > 0 ? (
              <div className="flex flex-wrap gap-3 pt-1">
                {settings.socialLinks.map((social) => (
                  <a
                    key={`${social.platform}-${social.url}`}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-display uppercase tracking-wider px-3 py-1.5 rounded-full border border-white/25 text-white/90 hover:bg-white/15 transition-colors"
                  >
                    {social.platform}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="text-base text-white mb-4">Navegación</h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link href="/catalogo" className="hover:text-[var(--hamsco-amber-soft)] transition-colors">
                  Catálogo de pallets y lotes
                </Link>
              </li>
              <li>
                <Link href="/como-comprar" className="hover:text-[var(--hamsco-amber-soft)] transition-colors">
                  Cómo comprar y envíos
                </Link>
              </li>
              <li>
                <Link href="/preguntas-frecuentes" className="hover:text-[var(--hamsco-amber-soft)] transition-colors">
                  Preguntas frecuentes
                </Link>
              </li>
              <li>
                <Link href="/cotizar" className="hover:text-[var(--hamsco-amber-soft)] transition-colors">
                  Solicitar cotización
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base text-white mb-4">Contacto y almacén</h3>
            <ul className="space-y-3 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber)] shrink-0" />
                <span className="tabular-nums">{settings.phoneDisplay}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber)] shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber)] shrink-0" />
                <span>{settings.warehouseAddress}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber)] shrink-0" />
                <span>{settings.businessHours}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base text-white mb-4">Legal y transparencia</h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link
                  href="/legal/privacidad"
                  className="hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/terminos-y-condiciones"
                  className="hover:text-[var(--hamsco-amber-soft)] transition-colors"
                >
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-white/60 hover:text-white transition-colors"
                >
                  Panel administrativo CMS
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/70">
          <p>
            © {year} {settings.brandName}. Todos los derechos reservados.
          </p>
          <p>
            Costco, Amazon y Walmart son marcas registradas de sus respectivos titulares; se mencionan únicamente para indicar el origen comercial de los saldos.
          </p>
        </div>
      </div>
    </footer>
  )
}
