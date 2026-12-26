import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, MessageCircle, PackageCheck, ShieldCheck, Truck } from 'lucide-react'
import React from 'react'

import { getHomePageData, getSiteSettings } from '@/lib/payload'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Cómo Comprar y Envíos',
  description:
    'Conoce cómo comprar pallets, saldos y liquidaciones en Hamsco Store México: fotos reales, cotización por código postal y envíos a los 32 estados.',
}

export const dynamic = 'force-dynamic'

export default async function ComoComprarPage() {
  const [home, settings] = await Promise.all([getHomePageData(), getSiteSettings()])
  const waUrl = buildWhatsAppUrl({
    phone: settings.whatsappNumber,
    defaultMessage: 'Hola Hamsco, quiero conocer el proceso de compra y envío para mi código postal.',
  })

  return (
    <>
      <section className="hamsco-section hamsco-section-warm border-b border-[var(--hamsco-sand)]">
        <div className="hamsco-container max-w-4xl space-y-4">
          <span className="hamsco-badge">Guía paso a paso</span>
          <h1>Cómo comprar pallets y lotes en Hamsco Store México</h1>
          <p className="text-base sm:text-lg text-[var(--hamsco-ink-muted)] leading-relaxed">
            Nuestro proceso está diseñado para darte certidumbre en cada etapa: sabes el origen real de tu mercancía, ves evidencia actual antes de pagar y recibes acompañamiento hasta tu entrega.
          </p>
        </div>
      </section>

      <section className="hamsco-section">
        <div className="hamsco-container space-y-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {home.howToBuySteps.map((step) => (
              <div key={step.stepNumber} className="hamsco-card p-6 flex flex-col">
                <span className="font-display text-4xl text-[var(--hamsco-amber)] tabular-nums mb-4">
                  {step.stepNumber}
                </span>
                <h2 className="text-xl mb-2">{step.title}</h2>
                <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="hamsco-card p-6 space-y-3">
              <Truck className="w-6 h-6 text-[var(--hamsco-blue-slate)]" />
              <h3 className="text-lg">Logística nacional y recolección</h3>
              <p className="text-sm text-[var(--hamsco-ink-muted)]">
                Enviamos tarimas emplayadas y cajas master a los 32 estados de la República mediante paquetería y transporte consolidado, o puedes recolectar en almacén previa cita.
              </p>
            </div>
            <div className="hamsco-card p-6 space-y-3">
              <ShieldCheck className="w-6 h-6 text-[var(--hamsco-amber-deep)]" />
              <h3 className="text-lg">Transparencia en saldos y liquidaciones</h3>
              <p className="text-sm text-[var(--hamsco-ink-muted)]">
                Indicamos claramente si el lote es sobreinventario nuevo, empaque dañado o devolución revisada Grado A/B. Nunca vendemos a ciegas sin mostrarte el lote físico.
              </p>
            </div>
            <div className="hamsco-card p-6 space-y-3">
              <PackageCheck className="w-6 h-6 text-[var(--hamsco-amber-deep)]" />
              <h3 className="text-lg">Acompañamiento posventa</h3>
              <p className="text-sm text-[var(--hamsco-ink-muted)]">
                Damos seguimiento a tu guía de envío, te asesoramos para maximizar tu rotación y priorizamos reposiciones para clientes frecuentes.
              </p>
            </div>
          </div>

          <div className="hamsco-card p-8 bg-[var(--hamsco-surface-warm)] space-y-5">
            <h2>Nuestros 4 pilares de servicio</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {home.pillars.map((pillar) => (
                <div key={pillar.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[var(--hamsco-amber-deep)] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base">{pillar.title}</h3>
                    <p className="text-sm text-[var(--hamsco-ink-muted)]">{pillar.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hamsco-btn-whatsapp"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Cotizar por WhatsApp</span>
              </a>
              <Link href="/catalogo" className="hamsco-btn-primary">
                <span>Explorar catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
