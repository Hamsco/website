import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import React from 'react'

import { QuoteForm } from '@/components/QuoteForm'
import { getCatalogOptions, getCategories, getSiteSettings } from '@/lib/payload'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Solicitar Cotización',
  description:
    'Cotiza pallets, lotes y envíos a tu código postal con Hamsco Store México. Atención para mayoreo, menudeo y clientes institucionales.',
}

export const dynamic = 'force-dynamic'

export default async function CotizarPage() {
  const [categories, modalities, budgetRanges, settings] = await Promise.all([
    getCategories(),
    getCatalogOptions('modality'),
    getCatalogOptions('budget-range'),
    getSiteSettings(),
  ])
  const waUrl = buildWhatsAppUrl({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })

  return (
    <section className="hamsco-section hamsco-section-warm min-h-[75vh]">
      <div className="hamsco-container">
        <div className="max-w-3xl space-y-3 mb-10">
          <span className="hamsco-badge">Atención directa</span>
          <h1>Cotiza tu lote por presupuesto y código postal</h1>
          <p className="text-base text-[var(--hamsco-ink-muted)]">
            Compártenos qué buscas y a dónde enviamos. Te respondemos con pallets disponibles, fotos reales y costo de envío sin compromiso.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <QuoteForm
              categories={categories}
              modalities={modalities}
              budgetRanges={budgetRanges}
              whatsappNumber={settings.whatsappNumber}
            />
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="hamsco-card p-6 space-y-4">
              <h2 className="text-xl">Canales directos de ventas</h2>
              <ul className="space-y-3.5 text-sm text-[var(--hamsco-ink)]">
                <li className="flex items-start gap-3">
                  <Phone className="w-4 h-4 mt-1 text-[var(--hamsco-amber-deep)] shrink-0" />
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">Teléfono / WhatsApp</span>
                    <strong className="tabular-nums">{settings.phoneDisplay}</strong>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="w-4 h-4 mt-1 text-[var(--hamsco-amber-deep)] shrink-0" />
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">Correo comercial</span>
                    <a href={`mailto:${settings.email}`} className="hamsco-link text-sm">
                      {settings.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-1 text-[var(--hamsco-blue-slate)] shrink-0" />
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">Almacén y piso de venta</span>
                    <span>{settings.warehouseAddress}</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 mt-1 text-[var(--hamsco-blue-slate)] shrink-0" />
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">Horario de atención</span>
                    <span>{settings.businessHours}</span>
                  </div>
                </li>
              </ul>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hamsco-btn-whatsapp w-full"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Abrir chat en WhatsApp</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
