import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react'
import React from 'react'

import { QuoteForm } from '@/components/QuoteForm'
import { MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import { getCatalogOptions, getCategories, getSiteSettings } from '@/lib/payload'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Ubicación, Horarios y Contacto',
  description:
    'Consulta la ubicación de almacén y piso de venta, horarios vigentes, formas de contacto y cotizador directo de Hamsco Store México.',
}

export const dynamic = 'force-dynamic'

export default async function ContactoPage() {
  const [categories, modalities, budgetRanges, settings] = await Promise.all([
    getCategories(),
    getCatalogOptions('modality'),
    getCatalogOptions('budget-range'),
    getSiteSettings(),
  ])

  const waUrl = buildWhatsAppUrl({
    phone: settings.whatsappNumber,
    customMessage:
      'Hola Hamsco, quiero confirmar ubicación, horarios vigentes y formas de pago en tienda física o almacén.',
  })

  return (
    <>
      <section className="hamsco-section hamsco-section-warm border-b border-[var(--hamsco-sand)]">
        <div className="hamsco-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3.5">
              <h1>Ubicación, horarios y contacto</h1>
              <p className="text-base sm:text-lg text-[var(--hamsco-ink-muted)] leading-relaxed max-w-2xl">
                Visítanos en piso de venta por pieza, agenda recolección de pallets o cotiza envío por fletera a tu CP.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="hamsco-card-static overflow-hidden aspect-[4/3] bg-white">
                <img
                  src={MASCOT_ILLUSTRATIONS.almacen.url}
                  alt={MASCOT_ILLUSTRATIONS.almacen.alt}
                  width={MASCOT_ILLUSTRATIONS.almacen.width}
                  height={MASCOT_ILLUSTRATIONS.almacen.height}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hamsco-section">
        <div className="hamsco-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="hamsco-card p-6 space-y-5">
              <h2 className="text-xl">Tienda física y almacén</h2>
              <ul className="space-y-4 text-sm text-[var(--hamsco-ink)]">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 mt-0.5 text-[var(--hamsco-blue-slate)] shrink-0" />
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">Dirección</span>
                    <strong className="text-[var(--hamsco-ink-strong)]">
                      {settings.warehouseAddress}
                    </strong>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-5 h-5 mt-0.5 text-[var(--hamsco-amber-deep)] shrink-0" />
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">
                      Horarios vigentes
                    </span>
                    <strong className="text-[var(--hamsco-ink-strong)]">
                      {settings.businessHours}
                    </strong>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="w-5 h-5 mt-0.5 text-[var(--hamsco-amber-deep)] shrink-0" />
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">
                      Teléfono / WhatsApp
                    </span>
                    <strong className="tabular-nums text-[var(--hamsco-ink-strong)]">
                      {settings.phoneDisplay}
                    </strong>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="w-5 h-5 mt-0.5 text-[var(--hamsco-blue-slate)] shrink-0" />
                  <div>
                    <span className="block text-xs text-[var(--hamsco-ink-muted)]">
                      Correo comercial
                    </span>
                    <a href={`mailto:${settings.email}`} className="hamsco-link text-sm">
                      {settings.email}
                    </a>
                  </div>
                </li>
              </ul>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hamsco-btn-whatsapp w-full"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Confirmar visita por WhatsApp</span>
              </a>
            </div>

            <div className="hamsco-card-static p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--hamsco-amber-deep)]">
                <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="text-base">Antes de visitarnos</h3>
              </div>
              <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
                En piso de venta puedes revisar cada pieza antes de pasar a caja. Para recolección de pallets cerrados recomendamos agendar cita por WhatsApp y validar disponibilidad del día.
              </p>
              <Link href="/servicios" className="hamsco-link text-sm pt-1">
                <span>Ver todas las modalidades de servicio</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div>
              <span className="hamsco-badge mb-2">Solicitud directa</span>
              <h2 className="text-2xl">Envíanos un mensaje o cotiza envío</h2>
              <p className="text-sm text-[var(--hamsco-ink-muted)] mt-1">
                Indícanos categoría, presupuesto y código postal para responderte con inventario disponible.
              </p>
            </div>
            <QuoteForm
              categories={categories}
              modalities={modalities}
              budgetRanges={budgetRanges}
              whatsappNumber={settings.whatsappNumber}
            />
          </div>
        </div>
      </section>
    </>
  )
}
