import type { Metadata } from 'next'
import { Inter, Montserrat } from 'next/font/google'
import React from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import { getSiteSettings } from '@/lib/payload'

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
    default: 'HAMSCO® — Pallets, Saldos y Liquidaciones en México',
    template: '%s | HAMSCO® México',
  },
  description:
    'Hamsco Store México (hamsco.mx): venta de pallets, saldos y liquidaciones de Costco, Amazon y Walmart para mayoreo, menudeo y clientes institucionales con fotos reales y envíos a todo México.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://hamsco.mx'),
}

export const dynamic = 'force-dynamic'

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await getSiteSettings()

  return (
    <html lang="es-MX" className={`${montserrat.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[var(--hamsco-ink)]">
        <Header settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
        <WhatsAppFloat
          phone={settings.whatsappNumber}
          defaultMessage={settings.whatsappDefaultMessage}
        />
      </body>
    </html>
  )
}
