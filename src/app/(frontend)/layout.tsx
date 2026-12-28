import type { Metadata } from 'next'
import { ConsentTheme } from 'c15t/next'
import { resolveConsent } from 'c15t/next/server'
import { Inter, Montserrat } from 'next/font/google'
import React, { Suspense } from 'react'

import { ConsentProvider } from '@/components/ConsentProvider'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { MobileDockBar } from '@/components/MobileDockBar'
import { SiteLoaderOverlay } from '@/components/SiteLoaderOverlay'
import { VercelAnalytics } from '@/components/VercelAnalytics'
import { hamscoConsentTheme } from '@/lib/consent-theme'
import { getSiteUrl } from '@/lib/env'
import { getHomePageData, getSiteSettings } from '@/lib/payload'

import './globals.css'

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--font-montserrat',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'HAMSCO® — Pallets de liquidación y mayoreo en México',
    template: '%s | HAMSCO® México',
  },
  description:
    'Hamsco Store México (hamsco.com.mx): pallets de liquidación, saldos y mayoreo de Costco, Amazon y Walmart con facturación CFDI, atención posventa humana y cotización por código postal.',
  metadataBase: new URL(getSiteUrl()),
}

export const dynamic = 'force-dynamic'

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [settings, home] = await Promise.all([getSiteSettings(), getHomePageData()])
  const gtagId = settings.gtagId || process.env.NEXT_PUBLIC_GTAG_ID || null
  const consentState = resolveConsent({ language: 'es' })

  return (
    <html lang="es-MX" className={`${montserrat.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-[var(--hamsco-canvas)] text-[var(--hamsco-ink)]">
        <ConsentTheme theme={hamscoConsentTheme} />
        <ConsentProvider state={consentState} gtagId={gtagId}>
          <Suspense fallback={null}>
            <SiteLoaderOverlay />
          </Suspense>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[var(--hamsco-ink-strong)] focus:text-white focus:text-sm focus:font-semibold"
          >
            Saltar al contenido principal
          </a>
          <Header settings={settings} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer settings={settings} closingBanner={home.closingBanner} />
          <MobileDockBar settings={settings} />
        </ConsentProvider>
        <VercelAnalytics />
      </body>
    </html>
  )
}
