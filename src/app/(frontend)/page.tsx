import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import React from 'react'

import { FaqAccordion } from '@/components/FaqAccordion'
import { FeaturedInventorySlider } from '@/components/home/FeaturedInventorySlider'
import { HomeHeroSection } from '@/components/home/HomeHeroSection'
import { HomeScrollShell } from '@/components/home/HomeScrollShell'
import { PillarsForkliftSection } from '@/components/home/PillarsForkliftSection'
import { ProcessShippingNotesSection } from '@/components/home/ProcessShippingNotesSection'
import { ReviewsPurchaseOrderSlider } from '@/components/home/ReviewsPurchaseOrderSlider'
import { SocialShippingBoxesSection } from '@/components/home/SocialShippingBoxesSection'
import { PageSections } from '@/components/PageSections'
import { QuoteForm } from '@/components/QuoteForm'
import {
  getHowToBuyIllustration,
  MASCOT_ILLUSTRATIONS,
} from '@/lib/mascot-illustrations'
import {
  getCatalogOptions,
  getCategories,
  getFaqs,
  getHomePageData,
  getLots,
  getPageBySlug,
  getSiteSettings,
  getTestimonials,
} from '@/lib/payload'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomePageData()
  const title = home.meta?.title || undefined
  const description = home.meta?.description || undefined
  const ogImage = home.meta?.image?.url

  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(ogImage ? { openGraph: { images: [{ url: ogImage }] } } : {}),
  }
}

export default async function HomePage() {
  const [
    settings,
    home,
    cmsHomePage,
    categories,
    featuredLots,
    testimonials,
    faqs,
    modalities,
    budgetRanges,
  ] = await Promise.all([
    getSiteSettings(),
    getHomePageData(),
    getPageBySlug('inicio'),
    getCategories(),
    getLots({ featuredOnly: true, limit: 6 }),
    getTestimonials(),
    getFaqs(),
    getCatalogOptions('modality'),
    getCatalogOptions('budget-range'),
  ])

  if (cmsHomePage && cmsHomePage.secciones.length > 0) {
    return (
      <PageSections
        secciones={cmsHomePage.secciones}
        settings={settings}
        lots={featuredLots}
        testimonials={testimonials}
        faqs={faqs}
        pageSlug="inicio"
      />
    )
  }

  const heroWaUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })

  const heroImage = home.hero.heroImage || MASCOT_ILLUSTRATIONS.mayoreo

  return (
    <HomeScrollShell>
      {/* 1. PORTADA: dispersión de letras en cursor + fondo multicapa (100svh) */}
      <HomeHeroSection
        badge={home.hero.badge}
        title={home.hero.title}
        subtitle={home.hero.subtitle}
        primaryCta={
          heroWaUrl
            ? {
                label: home.hero.primaryCtaLabel,
                href: heroWaUrl,
                isExternal: true,
                isWhatsApp: true,
              }
            : {
                label: home.hero.primaryCtaLabel || 'Solicitar cotización',
                href: '/cotizar',
              }
        }
        secondaryCta={{
          label: home.hero.secondaryCtaLabel || 'Explorar catálogo',
          href: '/catalogo',
        }}
        image={heroImage}
        elementosPortada={[
          { blockType: 'destacado', texto: 'Factura CFDI disponible' },
          { blockType: 'destacado', texto: 'Condición y origen declarados' },
          { blockType: 'destacado', texto: 'Flete cotizado a tu CP' },
          { blockType: 'indicadorScroll', texto: 'Explorar pilares' },
        ]}
      />

      {/* 2. PILARES (reestructurado debajo de portada): tarjetas pallet colocadas/recogidas por montacargas */}
      <PillarsForkliftSection
        badge="Nuestros pilares"
        heading="Friendly Industrial Retail: cercanía y solidez comercial"
        items={home.pillars.map((p) => ({
          titulo: p.title,
          descripcion: p.description,
        }))}
      />

      {/* 3. INVENTARIO DESTACADO (100vh sin invadir header + slider horizontal de 3 pallets) */}
      <FeaturedInventorySlider
        badge="Inventario destacado"
        heading="Pallets, cajas y lotes disponibles"
        subtitle="Precios de referencia + envío por CP · Opción de factura CFDI."
        lots={featuredLots}
        whatsappNumber={settings.whatsappNumber}
      />

      {/* 4. PROCESO SIMPLE: notas de envío de paquetería que se pegan sobre la página */}
      <ProcessShippingNotesSection
        badge="Proceso simple"
        heading="Cómo comprar en 4 pasos"
        steps={home.howToBuySteps.map((step, index) => {
          const stepVisual = getHowToBuyIllustration(index)
          return {
            numero: step.stepNumber,
            titulo: step.title,
            descripcion: step.description,
            imageUrl: stepVisual.url,
            imageAlt: stepVisual.alt,
          }
        })}
      />

      {/* 5. PRUEBA SOCIAL REAL: slider de reseñas estilo Órdenes de Compra */}
      {testimonials.length > 0 ? (
        <ReviewsPurchaseOrderSlider
          badge="Prueba social real"
          heading="Clientes y revendedores en México"
          testimonials={testimonials}
        />
      ) : null}

      {/* 6. SECCIÓN SOCIAL: Síguenos en redes sociales (cajas de envío desde Payload + embeds) */}
      <SocialShippingBoxesSection settings={settings} />

      {/* 7. COTIZACIÓN (#cotizar — sin scroll anidado en móvil) */}
      <section
        id="cotizar"
        data-hamsco-box-section="true"
        className="hamsco-home-section-full flex items-center bg-[var(--hamsco-surface-warm)] border-b border-[var(--hamsco-sand)] py-8 sm:py-10 lg:py-6"
      >
        <div className="hamsco-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <h2 className="!text-[clamp(1.3rem,2.1vw,1.85rem)]">
                  Cotiza lotes y flete a tu CP
                </h2>
                <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] mt-1.5">
                  Sin compromiso. Recibe existencias vigentes, costo de envío y opción CFDI.
                </p>
              </div>

              <div className="hamsco-card-static overflow-hidden aspect-[16/10] bg-white hidden lg:block">
                <img
                  src={MASCOT_ILLUSTRATIONS.envios.url}
                  alt={MASCOT_ILLUSTRATIONS.envios.alt}
                  width={MASCOT_ILLUSTRATIONS.envios.width}
                  height={MASCOT_ILLUSTRATIONS.envios.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              <ul className="space-y-2 text-xs sm:text-sm text-[var(--hamsco-ink)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--hamsco-amber-deep)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Existencias y condición confirmadas antes de pagar.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--hamsco-amber-deep)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Atención humana y seguimiento posventa directo.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--hamsco-blue-slate-text)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Factura fiscal CFDI opcional en tu cotización.</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <QuoteForm
                categories={categories}
                modalities={modalities}
                budgetRanges={budgetRanges}
                whatsappNumber={settings.whatsappNumber}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. PREGUNTAS FRECUENTES */}
      <section
        data-hamsco-box-section="true"
        className="hamsco-home-section-full flex flex-col justify-center bg-white border-b border-[var(--hamsco-sand)] py-8 sm:py-10 lg:py-6"
      >
        <div className="hamsco-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-4 space-y-3">
              <div>
                <h2 className="!text-[clamp(1.3rem,2.1vw,1.85rem)]">Resolvemos tus dudas</h2>
                <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] mt-1">
                  Liquidaciones, envíos por CP y facturación CFDI.
                </p>
              </div>
              <div className="hamsco-card-static overflow-hidden aspect-[4/3] bg-[var(--hamsco-surface-warm)] max-w-[260px] hidden lg:block">
                <img
                  src={MASCOT_ILLUSTRATIONS.soporte.url}
                  alt={MASCOT_ILLUSTRATIONS.soporte.alt}
                  width={MASCOT_ILLUSTRATIONS.soporte.width}
                  height={MASCOT_ILLUSTRATIONS.soporte.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <Link href="/preguntas-frecuentes" className="hamsco-link text-sm min-h-[40px]">
                <span>Ver todas las preguntas</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={faqs.slice(0, 5)} includeJsonLd />
            </div>
          </div>
        </div>
      </section>
    </HomeScrollShell>
  )
}
