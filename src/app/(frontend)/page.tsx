import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Camera,
  CheckCircle2,
  MessageCircle,
  Package,
  ShieldCheck,
  Star,
  Store,
  Truck,
} from 'lucide-react'
import React from 'react'

import { BrandLogo } from '@/components/BrandLogo'
import { FaqAccordion } from '@/components/FaqAccordion'
import { LotCard } from '@/components/LotCard'
import { QuoteForm } from '@/components/QuoteForm'
import {
  getCatalogOptions,
  getCategories,
  getFaqs,
  getHomePageData,
  getLots,
  getSiteSettings,
  getTestimonials,
} from '@/lib/payload'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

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

const MODALITY_ICONS: Record<string, typeof Package> = {
  mayoreo: Package,
  menudeo: Store,
  institucional: Building2,
}

export default async function HomePage() {
  const [
    settings,
    home,
    categories,
    featuredLots,
    testimonials,
    faqs,
    origins,
    modalities,
    budgetRanges,
  ] = await Promise.all([
    getSiteSettings(),
    getHomePageData(),
    getCategories(),
    getLots({ featuredOnly: true, limit: 6 }),
    getTestimonials(),
    getFaqs(),
    getCatalogOptions('origin'),
    getCatalogOptions('modality'),
    getCatalogOptions('budget-range'),
  ])

  const primaryOrigins = origins.slice(0, 3)

  const heroWaUrl = buildWhatsAppUrl({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })

  return (
    <>
      {/* 1. HERO PRINCIPAL */}
      <section className="hamsco-section hamsco-section-warm border-b border-[var(--hamsco-sand)]">
        <div className="hamsco-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="hamsco-badge">
                <BadgeCheck className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)]" />
                {home.hero.badge}
              </span>

              <h1>{home.hero.title}</h1>

              <p className="text-base sm:text-lg text-[var(--hamsco-ink-muted)] max-w-2xl leading-relaxed">
                {home.hero.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                <a
                  href={heroWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hamsco-btn-whatsapp"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  <span>{home.hero.primaryCtaLabel}</span>
                </a>
                <Link href="/catalogo" className="hamsco-btn-primary">
                  <span>{home.hero.secondaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-[var(--hamsco-ink-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[var(--hamsco-amber-deep)]" />
                  Fotos y video real previo al pago
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[var(--hamsco-blue-slate)]" />
                  Envíos a los 32 estados
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--hamsco-amber-deep)]" />
                  Condiciones 100% transparentes
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="hamsco-card overflow-hidden">
                {home.hero.heroImage ? (
                  <div className="relative aspect-[4/3]">
                    <img
                      src={home.hero.heroImage.url}
                      alt={home.hero.heroImage.alt}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 flex items-end p-5"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(46, 43, 40, 0.78) 0%, rgba(46, 43, 40, 0.1) 60%, transparent 100%)',
                      }}
                    >
                      <p className="text-white text-sm font-display">
                        Inventario real en almacén · Cotización directa sin intermediarios
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 sm:p-7 bg-gradient-to-br from-white via-[#FFFDF9] to-[#FCD478]/25 space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="hamsco-badge">Transparencia Operativa</span>
                      <span className="text-xs font-semibold text-[var(--hamsco-blue-slate)]">
                        Actualización semanal
                      </span>
                    </div>

                    <div className="space-y-3">
                      <h2 className="text-xl sm:text-2xl">
                        Elige origen, revisa evidencia real y recibe tu tarima a tiempo
                      </h2>
                      <p className="text-sm text-[var(--hamsco-ink-muted)]">
                        Sube fotos reales de tus tarimas emplayadas y piso de venta desde el panel{' '}
                        <strong className="text-[var(--hamsco-ink-strong)]">/admin</strong> de PayloadCMS.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                      {primaryOrigins.map((origin) => (
                        <Link
                          key={origin.slug}
                          href={`/catalogo?origen=${origin.slug}`}
                          className="p-3 rounded-lg bg-white border border-[var(--hamsco-sand)] hover:border-[var(--hamsco-amber-deep)] transition-colors text-center"
                        >
                          <span className="block font-display text-sm text-[var(--hamsco-ink-strong)]">
                            {origin.label.replace(/^Origen\s+/i, '')}
                          </span>
                          <span className="text-[11px] text-[var(--hamsco-blue-slate)] font-semibold">
                            Ver lotes →
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Métricas */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
            {home.metrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-white rounded-[var(--radius-md)] border border-[var(--hamsco-sand)] p-5"
              >
                <p className="font-display text-2xl sm:text-3xl text-[var(--hamsco-amber-deep)] tabular-nums">
                  {metric.value}
                </p>
                <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] mt-1">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. ORÍGENES VERIFICADOS */}
      <section className="hamsco-section">
        <div className="hamsco-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <span className="hamsco-badge mb-3">Origen transparente</span>
              <h2>Lotes de las cadenas retail con mayor rotación</h2>
            </div>
            <Link href="/catalogo" className="hamsco-link text-sm">
              <span>Ver catálogo completo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {primaryOrigins.map((origin) => (
              <div key={origin.slug} className="hamsco-card p-6 flex flex-col">
                <span className="hamsco-badge self-start mb-3">Liquidación verificada</span>
                <h3 className="text-xl mb-2">{origin.label}</h3>
                <p className="text-sm text-[var(--hamsco-ink-muted)] mb-5 flex-1">
                  {origin.description ||
                    'Lotes verificados con fotos y video real del inventario disponible.'}
                </p>
                <Link href={`/catalogo?origen=${origin.slug}`} className="hamsco-link text-sm">
                  <span>Explorar {origin.label.toLowerCase()}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CATÁLOGO DESTACADO */}
      <section className="hamsco-section hamsco-section-warm border-y border-[var(--hamsco-sand)]">
        <div className="hamsco-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="hamsco-badge mb-3">Inventario destacado</span>
              <h2>Pallets, cajas y lotes disponibles esta semana</h2>
              <p className="text-sm sm:text-base text-[var(--hamsco-ink-muted)] mt-2">
                Todos los lotes se administran en tiempo real desde PayloadCMS. Solicita fotos y video actual de la tarima exacta por WhatsApp.
              </p>
            </div>
            <Link href="/catalogo" className="hamsco-btn-outline text-sm self-start md:self-auto">
              <span>Ver todos los lotes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredLots.map((lot) => (
              <LotCard key={lot.id} lot={lot} whatsappNumber={settings.whatsappNumber} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. MODALIDADES DE COMPRA */}
      <section className="hamsco-section">
        <div className="hamsco-container">
          <div className="max-w-2xl mb-10">
            <span className="hamsco-badge mb-3">Soluciones a tu escala</span>
            <h2>Mayoreo, menudeo y abastecimiento institucional</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {modalities.map((item) => {
              const Icon = MODALITY_ICONS[item.slug] || Package
              return (
                <div key={item.slug} className="hamsco-card p-6 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="hamsco-badge">Modalidad activa</span>
                    <div className="w-10 h-10 rounded-xl bg-[var(--hamsco-amber-soft)]/60 text-[var(--hamsco-amber-deep)] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="text-xl mb-2">{item.label}</h3>
                  <p className="text-sm text-[var(--hamsco-ink-muted)] mb-5 flex-1">
                    {item.description ||
                      'Opciones flexibles adaptadas a tu volumen de compra y código postal.'}
                  </p>
                  <Link href={`/catalogo?modalidad=${item.slug}`} className="hamsco-link text-sm">
                    <span>Ver opciones disponibles</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. PILARES Y CÓMO COMPRAR */}
      <section className="hamsco-section hamsco-section-warm border-y border-[var(--hamsco-sand)]">
        <div className="hamsco-container space-y-16">
          <div>
            <div className="max-w-2xl mb-8">
              <span className="hamsco-badge mb-3">Nuestros pilares</span>
              <h2>Friendly Industrial Retail: cercanía y solidez comercial</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {home.pillars.map((pillar) => (
                <div key={pillar.title} className="hamsco-card p-5 flex flex-col">
                  <CheckCircle2 className="w-5 h-5 text-[var(--hamsco-amber-deep)] mb-3" />
                  <h3 className="text-lg mb-2">{pillar.title}</h3>
                  <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <span className="hamsco-badge mb-3">Proceso simple</span>
                <h2>¿Cómo comprar pallets en Hamsco Store México?</h2>
              </div>
              <Link href="/como-comprar" className="hamsco-link text-sm">
                <span>Ver guía completa de compra y envíos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {home.howToBuySteps.map((step) => (
                <div key={step.stepNumber} className="hamsco-card p-6 flex flex-col">
                  <span className="font-display text-3xl text-[var(--hamsco-amber)] tabular-nums mb-3">
                    {step.stepNumber}
                  </span>
                  <h3 className="text-lg mb-2">{step.title}</h3>
                  <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. PRUEBA SOCIAL / TESTIMONIOS */}
      <section className="hamsco-section">
        <div className="hamsco-container">
          <div className="max-w-2xl mb-10">
            <span className="hamsco-badge mb-3">Prueba social real</span>
            <h2>Clientes y revendedores en todo México confían en Hamsco</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <blockquote key={t.id} className="hamsco-card p-6 flex flex-col m-0">
                <div className="flex items-center gap-1 text-[var(--hamsco-amber)] mb-3" aria-label={`Calificación ${t.rating} de 5`}>
                  {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-[var(--hamsco-ink)] leading-relaxed flex-1 mb-5">
                  “{t.quote}”
                </p>
                <footer className="pt-4 border-t border-[var(--hamsco-sand)]/70">
                  <p className="font-display text-sm text-[var(--hamsco-ink-strong)]">
                    {t.authorName}
                  </p>
                  <p className="text-xs text-[var(--hamsco-ink-muted)]">
                    {t.buyerType} · {t.city}
                  </p>
                  {t.purchasedLotSummary ? (
                    <span className="inline-block mt-2 text-xs font-semibold text-[var(--hamsco-blue-slate)]">
                      Adquirió: {t.purchasedLotSummary}
                    </span>
                  ) : null}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ + FORMULARIO DE COTIZACIÓN */}
      <section className="hamsco-section hamsco-section-warm border-t border-[var(--hamsco-sand)]">
        <div className="hamsco-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="hamsco-badge mb-3">Dudas frecuentes</span>
                <h2>Resolvemos tus preguntas antes de invertir</h2>
              </div>
              <FaqAccordion items={faqs.slice(0, 6)} includeJsonLd />
              <Link href="/preguntas-frecuentes" className="hamsco-link text-sm">
                <span>Ver todas las preguntas frecuentes</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div>
                <span className="hamsco-badge mb-3">Cotizador rápido</span>
                <h2>Cotiza lotes y envío a tu código postal</h2>
                <p className="text-sm text-[var(--hamsco-ink-muted)] mt-1">
                  Registra tu solicitud o continúa directo a WhatsApp con tus datos prellenados.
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
        </div>
      </section>

      {/* 8. BANNER DE CIERRE (DEGRADADO AZUL MARINO CORPORATIVO + LOGO NEGATIVO) */}
      <section className="hamsco-navy-surface border-b border-white/10">
        <div className="hamsco-container py-14 md:py-16">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <BrandLogo
                variant="negative"
                customSrc={settings.logoNegativeUrl}
                height={48}
              />
              <h2 className="!text-white">{home.closingBanner.title}</h2>
              <p className="text-white/85 text-sm sm:text-base leading-relaxed">
                {home.closingBanner.description}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href={heroWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hamsco-btn-whatsapp"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>{home.closingBanner.ctaLabel}</span>
              </a>
              <Link href="/cotizar" className="hamsco-btn-primary">
                <span>Ir al cotizador</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
