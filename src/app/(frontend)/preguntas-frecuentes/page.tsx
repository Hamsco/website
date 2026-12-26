import type { Metadata } from 'next'
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import React from 'react'

import { FaqAccordion } from '@/components/FaqAccordion'
import { getFaqs, getSiteSettings } from '@/lib/payload'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Preguntas Frecuentes',
  description:
    'Respuestas claras sobre origen de lotes, fotos reales, envíos a todo México, facturación y compras de mayoreo y menudeo en Hamsco Store México.',
}

export const dynamic = 'force-dynamic'

export default async function FaqsPage() {
  const [faqs, settings] = await Promise.all([getFaqs(), getSiteSettings()])
  const waUrl = buildWhatsAppUrl({
    phone: settings.whatsappNumber,
    defaultMessage: 'Hola Hamsco, tengo una duda antes de realizar mi compra.',
  })

  return (
    <section className="hamsco-section hamsco-section-warm min-h-[70vh]">
      <div className="hamsco-container max-w-4xl space-y-8">
        <div className="space-y-3">
          <span className="hamsco-badge">Centro de ayuda</span>
          <h1>Preguntas frecuentes</h1>
          <p className="text-base text-[var(--hamsco-ink-muted)]">
            Transparencia total sobre nuestros pallets de Costco, Amazon y Walmart, envíos nacionales y garantías de servicio.
          </p>
        </div>

        <div className="hamsco-card p-6 sm:p-8">
          <FaqAccordion items={faqs} includeJsonLd />
        </div>

        <div className="hamsco-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white">
          <div>
            <h2 className="text-xl">¿Tienes otra duda específica?</h2>
            <p className="text-sm text-[var(--hamsco-ink-muted)] mt-1">
              Nuestro equipo comercial te atiende directo por WhatsApp o mediante el cotizador.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hamsco-btn-whatsapp text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Escribir por WhatsApp</span>
            </a>
            <Link href="/cotizar" className="hamsco-btn-outline text-sm">
              <span>Ir a cotizar</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
