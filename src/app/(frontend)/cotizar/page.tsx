import type { Metadata } from 'next'
import Link from 'next/link'
import { Clock, FileCheck2, Mail, MapPin, MessageCircle, Phone, X } from 'lucide-react'
import React from 'react'

import { HomeScrollShell } from '@/components/home/HomeScrollShell'
import { ReviewsPurchaseOrderSlider } from '@/components/home/ReviewsPurchaseOrderSlider'
import { ScatterHeadline } from '@/components/home/ScatterHeadline'
import { SocialShippingBoxesSection } from '@/components/home/SocialShippingBoxesSection'
import { QuoteForm } from '@/components/QuoteForm'
import { MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import {
  getCatalogOptions,
  getCategories,
  getSiteSettings,
  getTestimonials,
} from '@/lib/payload'
import {
  buildWhatsAppUrlOrNull,
  isConfiguredAddress,
  isConfiguredHours,
  isConfiguredPhoneDisplay,
} from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Solicitar Cotización',
  description:
    'Cotiza pallets, lotes y envíos a tu código postal con Hamsco Store México. Facturación CFDI y atención posventa para mayoreo, menudeo y empresas.',
}

export const dynamic = 'force-dynamic'

interface CotizarPageProps {
  searchParams?: Promise<{
    lote?: string
    sku?: string
    categoria?: string
    cp?: string
    modalidad?: string
  }>
}

export default async function CotizarPage({ searchParams }: CotizarPageProps) {
  const params = (await searchParams) ?? {}
  const defaultLotTitle = typeof params.lote === 'string' ? params.lote.trim() : ''
  const defaultSku = typeof params.sku === 'string' ? params.sku.trim() : ''
  const defaultLotReference = defaultSku
    ? `${defaultLotTitle} (${defaultSku})`.trim()
    : defaultLotTitle
  const rawCategory = typeof params.categoria === 'string' ? params.categoria.trim() : ''
  const defaultPostalCode = typeof params.cp === 'string' ? params.cp.trim() : ''
  const defaultModality = typeof params.modalidad === 'string' ? params.modalidad.trim() : ''

  const [categories, modalities, budgetRanges, settings, testimonials] = await Promise.all([
    getCategories(),
    getCatalogOptions('modality'),
    getCatalogOptions('budget-range'),
    getSiteSettings(),
    getTestimonials(),
  ])

  const matchedCategory = categories.find(
    (c) =>
      c.slug.toLowerCase() === rawCategory.toLowerCase() ||
      c.name.toLowerCase() === rawCategory.toLowerCase(),
  )
  const defaultCategory = matchedCategory ? matchedCategory.slug : ''

  const waUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
    lotTitle: defaultLotTitle || undefined,
    sku: defaultSku || undefined,
    postalCode: defaultPostalCode.length === 5 ? defaultPostalCode : undefined,
  })
  const hasPhone = isConfiguredPhoneDisplay(settings.phoneDisplay)
  const hasAddress = isConfiguredAddress(settings.warehouseAddress)
  const hasHours = isConfiguredHours(settings.businessHours)

  return (
    <HomeScrollShell>
      {/* 1. Sección Cotizador 100vh con fondo multicapa + titular dispersivo */}
      <section
        id="cotizador-hamsco"
        data-hamsco-box-section="true"
        aria-label="Solicitar cotización"
        className="hamsco-home-section-full flex flex-col justify-between border-b border-[var(--hamsco-sand)]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 65% at 88% 20%, rgba(252, 212, 120, 0.45) 0%, transparent 65%), radial-gradient(ellipse 52% 60% at 8% 88%, rgba(88, 124, 180, 0.18) 0%, transparent 65%), linear-gradient(135deg, #FFFDF8 0%, #FAF2E1 52%, #EFF3F9 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="h-1.5 w-full shrink-0"
          style={{
            background:
              'linear-gradient(90deg, #FBA904 0%, #FCD478 38%, #587CB4 74%, #162044 100%)',
          }}
        />

        <div className="hamsco-container flex-1 flex flex-col justify-between py-7 sm:py-8 lg:py-5 min-h-0 gap-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 shrink-0">
            <div className="space-y-1 max-w-3xl">
              <ScatterHeadline
                text="Cotiza tu lote por presupuesto y código postal"
                className="!text-[clamp(1.35rem,2.4vw,2.15rem)] !leading-tight text-[var(--hamsco-ink-strong)]"
              />
              <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)]">
                Indícanos modalidad, código postal y si requieres CFDI para enviarte inventario vigente y flete exacto.
              </p>
            </div>

            {defaultLotTitle ? (
              <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-[#8E827A] text-xs shrink-0">
                <span className="text-[var(--hamsco-ink-muted)]">Lote:</span>
                <strong className="text-[var(--hamsco-ink-strong)]">{defaultLotTitle}</strong>
                {defaultSku ? (
                  <span className="tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[var(--hamsco-canvas)] border border-[var(--hamsco-sand)]">
                    {defaultSku}
                  </span>
                ) : null}
                <Link
                  href="/cotizar"
                  aria-label="Quitar lote seleccionado"
                  className="inline-flex items-center gap-0.5 font-semibold text-[var(--hamsco-blue-slate-text)] hover:underline"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cambiar</span>
                </Link>
              </div>
            ) : null}
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start min-h-0 pb-2">
            <div className="lg:col-span-7">
              <QuoteForm
                categories={categories}
                modalities={modalities}
                budgetRanges={budgetRanges}
                whatsappNumber={settings.whatsappNumber}
                defaultLotReference={defaultLotReference}
                defaultCategory={defaultCategory}
                defaultPostalCode={defaultPostalCode}
                defaultModality={defaultModality}
              />
            </div>

            <aside className="lg:col-span-5 space-y-4">
              <div className="hamsco-card-static overflow-hidden aspect-[16/10] bg-white hidden sm:block">
                <img
                  src={MASCOT_ILLUSTRATIONS.envios.url}
                  alt={MASCOT_ILLUSTRATIONS.envios.alt}
                  width={MASCOT_ILLUSTRATIONS.envios.width}
                  height={MASCOT_ILLUSTRATIONS.envios.height}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="hamsco-card-static p-5 space-y-3 bg-white">
                <h2 className="!text-lg">Canales directos de ventas</h2>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--hamsco-ink)]">
                  {hasPhone ? (
                    <li className="flex items-start gap-2.5">
                      <Phone className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber-deep)] shrink-0" />
                      <div>
                        <span className="block text-[11px] text-[var(--hamsco-ink-muted)]">
                          Teléfono / WhatsApp
                        </span>
                        <strong className="tabular-nums">{settings.phoneDisplay}</strong>
                      </div>
                    </li>
                  ) : null}
                  {settings.email ? (
                    <li className="flex items-start gap-2.5">
                      <Mail className="w-4 h-4 mt-0.5 text-[var(--hamsco-amber-deep)] shrink-0" />
                      <div>
                        <span className="block text-[11px] text-[var(--hamsco-ink-muted)]">
                          Correo comercial
                        </span>
                        <a href={`mailto:${settings.email}`} className="hamsco-link text-xs sm:text-sm">
                          {settings.email}
                        </a>
                      </div>
                    </li>
                  ) : null}
                  {hasAddress ? (
                    <li className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 mt-0.5 text-[var(--hamsco-blue-slate-text)] shrink-0" />
                      <span>{settings.warehouseAddress}</span>
                    </li>
                  ) : null}
                  {hasHours ? (
                    <li className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 mt-0.5 text-[var(--hamsco-blue-slate-text)] shrink-0" />
                      <span>{settings.businessHours}</span>
                    </li>
                  ) : null}
                  <li className="flex items-start gap-2.5 pt-2 border-t border-[var(--hamsco-sand)]/60">
                    <FileCheck2 className="w-4 h-4 mt-0.5 text-[var(--hamsco-blue-slate-text)] shrink-0" />
                    <span>Factura CFDI y seguimiento posventa humano.</span>
                  </li>
                </ul>

                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hamsco-btn-whatsapp w-full min-h-[42px] text-xs sm:text-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Abrir chat en WhatsApp</span>
                  </a>
                ) : null}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 2. Prueba social real estilo Órdenes de Compra (100vh) */}
      {testimonials.length > 0 ? (
        <ReviewsPurchaseOrderSlider
          badge="Prueba social real"
          heading="Órdenes verificadas de nuestros clientes"
          testimonials={testimonials}
        />
      ) : null}

      {/* 3. Síguenos en redes sociales: cajas de envío + embeds (100vh) */}
      <SocialShippingBoxesSection settings={settings} />
    </HomeScrollShell>
  )
}
