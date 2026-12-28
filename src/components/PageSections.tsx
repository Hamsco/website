import Link from 'next/link'
import { ArrowRight, BadgeCheck, CheckCircle2, Info, MessageCircle, Star } from 'lucide-react'
import React from 'react'

import {
  getFallbackOption,
  type FaqItem,
  type LotItem,
  type PageBlockItem,
  type SiteSettingsData,
  type TestimonialItem,
} from '@/lib/fallback-data'
import {
  getServicePageIllustration,
  MASCOT_ILLUSTRATIONS,
  resolveContextualMascot,
} from '@/lib/mascot-illustrations'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'
import { BrandLogo } from './BrandLogo'
import { DynamicCmsForm, type CmsFormConfig } from './DynamicCmsForm'
import { FaqAccordion } from './FaqAccordion'
import { HeroPalletScrollSection } from './HeroPalletScrollSection'
import { FeaturedInventorySlider } from './home/FeaturedInventorySlider'
import { HomeHeroSection } from './home/HomeHeroSection'
import { HomeScrollShell } from './home/HomeScrollShell'
import { PillarsForkliftSection } from './home/PillarsForkliftSection'
import { ProcessShippingNotesSection } from './home/ProcessShippingNotesSection'
import { ReviewsPurchaseOrderSlider } from './home/ReviewsPurchaseOrderSlider'
import { SocialShippingBoxesSection } from './home/SocialShippingBoxesSection'
import { LotCard } from './LotCard'
import { RichText } from './RichText'

interface PageSectionsProps {
  secciones: PageBlockItem[]
  settings: SiteSettingsData
  lots?: LotItem[]
  testimonials?: TestimonialItem[]
  faqs?: FaqItem[]
  enableHero3D?: boolean
  pageSlug?: string
  /** Activa experiencia de cajas 100vh con animaciones (Home, Servicios y subpáginas) */
  immersiveBoxes?: boolean
  /** Asegura incluir Reseñas (OC) y Redes Sociales (cajas) al final si no vienen en bloques */
  alwaysIncludeSocialAndReviews?: boolean
  /** Barra contextual opcional arriba de la portada (ej. breadcrumbs en subpáginas de servicios) */
  heroTopBar?: React.ReactNode
}

function resolveActionUrl(
  url: string | null | undefined,
  defaultWaUrl: string | null,
  phone: string,
  customMessage?: string | null,
): string {
  const clean = url?.trim() || ''
  if (!clean || clean.toLowerCase() === 'whatsapp') {
    if (customMessage && customMessage.trim()) {
      return buildWhatsAppUrlOrNull({ phone, customMessage }) || '/cotizar'
    }
    return defaultWaUrl || '/cotizar'
  }
  if (clean.toLowerCase().startsWith('whatsapp:')) {
    const inlineMsg = clean.slice('whatsapp:'.length).trim()
    return buildWhatsAppUrlOrNull({ phone, customMessage: inlineMsg || customMessage }) || '/cotizar'
  }
  return clean
}

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url)
}

function isWhatsAppUrl(url: string): boolean {
  return /^https:\/\/wa\.me\//i.test(url)
}

function getPilaresGridClass(count: number, hasLinks: boolean): string {
  if (count <= 2) return 'grid-cols-1 md:grid-cols-2'
  if (count === 3) return 'grid-cols-1 md:grid-cols-3'
  if (count === 4 && hasLinks) return 'grid-cols-1 md:grid-cols-2'
  if (count === 5) return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
}

function getPasosGridClass(count: number): string {
  if (count <= 2) return 'grid-cols-1 md:grid-cols-2'
  if (count === 3) return 'grid-cols-1 md:grid-cols-3'
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
}

export function PageSections({
  secciones,
  settings,
  lots = [],
  testimonials = [],
  faqs = [],
  enableHero3D = false,
  pageSlug,
  immersiveBoxes,
  alwaysIncludeSocialAndReviews = false,
  heroTopBar,
}: PageSectionsProps) {
  const waUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })

  const isHomePage = pageSlug === 'inicio'
  const isImmersive = immersiveBoxes ?? isHomePage

  // En modo cajas 100vh (Home, Servicios y subpáginas):
  // - Elimina metricas y llamadoAccion duplicado (cierre integrado en Footer azul)
  // - En Home, reestructura para que Pilares aparezca inmediatamente debajo de Portada
  const orderedSecciones: PageBlockItem[] = isImmersive
    ? (() => {
        const filtered = secciones.filter(
          (b) => b.blockType !== 'metricas' && b.blockType !== 'llamadoAccion',
        )
        if (!isHomePage) return filtered

        const portadaIndex = filtered.findIndex((b) => b.blockType === 'portada')
        const pilaresBlocks = filtered.filter((b) => b.blockType === 'pilares')
        if (portadaIndex === -1 || pilaresBlocks.length === 0) return filtered

        const restWithoutPilares: PageBlockItem[] = filtered.filter(
          (b) => b.blockType !== 'pilares',
        )
        const newPortadaIdx = restWithoutPilares.findIndex((b) => b.blockType === 'portada')
        const result: PageBlockItem[] = [...restWithoutPilares]
        result.splice(newPortadaIdx + 1, 0, ...pilaresBlocks)
        return result
      })()
    : secciones

  const hasTestimonialsBlock = orderedSecciones.some((b) => b.blockType === 'testimonios')

  // Posición donde insertar "Síguenos en redes sociales" (y reseñas si no hay bloque)
  const socialInsertAfterIdx = isImmersive
    ? (() => {
        const testIdx = orderedSecciones.findIndex(
          (b) => b.blockType === 'testimonios' && testimonials.length > 0,
        )
        if (testIdx !== -1) return testIdx
        const pasosIdx = orderedSecciones.findIndex((b) => b.blockType === 'pasos')
        if (pasosIdx !== -1) return pasosIdx
        const lotesIdx = orderedSecciones.findIndex((b) => b.blockType === 'lotesDestacados')
        if (lotesIdx !== -1) return lotesIdx
        return orderedSecciones.length - 1
      })()
    : -1

  // ID de destino para el botón scroll de la portada
  const firstNextSectionId = (() => {
    const second = orderedSecciones[1]
    if (!second) return 'redes-sociales'
    switch (second.blockType) {
      case 'pilares':
        return 'pilares-hamsco'
      case 'lotesDestacados':
        return 'inventario-destacado'
      case 'pasos':
        return 'proceso-simple'
      case 'testimonios':
        return 'prueba-real'
      case 'contenido':
        return 'contenido-hamsco-1'
      default:
        return 'faqs-hamsco'
    }
  })()

  const renderedSections = (
    <>
      {orderedSecciones.map((bloque, idx) => {
        let blockNode: React.ReactNode = null

        switch (bloque.blockType) {
          case 'portada': {
            const primaryHref = bloque.botonPrimarioTexto
              ? resolveActionUrl(
                  bloque.botonPrimarioUrl,
                  waUrl,
                  settings.whatsappNumber,
                  bloque.mensajeWhatsapp,
                )
              : null
            const secondaryHref = bloque.botonSecundarioTexto
              ? resolveActionUrl(
                  bloque.botonSecundarioUrl,
                  waUrl,
                  settings.whatsappNumber,
                  bloque.mensajeWhatsapp,
                )
              : null

            const heroCopy = (
              <>
                {bloque.etiqueta ? (
                  <span className="hamsco-badge">
                    <BadgeCheck className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)]" />
                    {bloque.etiqueta}
                  </span>
                ) : null}
                <h1>{bloque.encabezado}</h1>
                {bloque.subtitulo ? (
                  <p className="text-base sm:text-lg text-[var(--hamsco-ink-muted)] max-w-2xl leading-relaxed">
                    {bloque.subtitulo}
                  </p>
                ) : null}
                {primaryHref || secondaryHref ? (
                  <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                    {primaryHref && bloque.botonPrimarioTexto ? (
                      isExternalUrl(primaryHref) ? (
                        <a
                          href={primaryHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={
                            isWhatsAppUrl(primaryHref)
                              ? 'hamsco-btn-whatsapp'
                              : 'hamsco-btn-primary'
                          }
                        >
                          {isWhatsAppUrl(primaryHref) ? (
                            <MessageCircle className="w-5 h-5" aria-hidden="true" />
                          ) : null}
                          <span>{bloque.botonPrimarioTexto}</span>
                        </a>
                      ) : (
                        <Link href={primaryHref} className="hamsco-btn-primary">
                          <span>{bloque.botonPrimarioTexto}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      )
                    ) : null}
                    {secondaryHref && bloque.botonSecundarioTexto ? (
                      isExternalUrl(secondaryHref) ? (
                        <a
                          href={secondaryHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={
                            isWhatsAppUrl(secondaryHref)
                              ? 'hamsco-btn-whatsapp'
                              : 'hamsco-btn-outline'
                          }
                        >
                          {isWhatsAppUrl(secondaryHref) ? (
                            <MessageCircle className="w-5 h-5" aria-hidden="true" />
                          ) : null}
                          <span>{bloque.botonSecundarioTexto}</span>
                        </a>
                      ) : (
                        <Link href={secondaryHref} className="hamsco-btn-outline">
                          <span>{bloque.botonSecundarioTexto}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      )
                    ) : null}
                  </div>
                ) : null}
              </>
            )

            if (enableHero3D && idx === 0 && !bloque.imagen) {
              blockNode = (
                <HeroPalletScrollSection key={`portada-${idx}`}>{heroCopy}</HeroPalletScrollSection>
              )
              break
            }

            const portadaImage =
              bloque.imagen ||
              (pageSlug
                ? getServicePageIllustration(pageSlug)
                : resolveContextualMascot(`${bloque.encabezado} ${bloque.etiqueta || ''}`, idx))

            const isImmersiveCover = isImmersive && idx === 0

            if (isImmersiveCover) {
              const resolvedElements = (bloque.elementosPortada ?? []).map((el) => {
                if (el.blockType === 'accesoRapido') {
                  return {
                    ...el,
                    url: resolveActionUrl(
                      el.url,
                      waUrl,
                      settings.whatsappNumber,
                      bloque.mensajeWhatsapp,
                    ),
                  }
                }
                return el
              })

              blockNode = (
                <HomeHeroSection
                  key={`portada-${idx}`}
                  fitBelowHeader={!isHomePage}
                  scrollTargetId={firstNextSectionId}
                  topBar={heroTopBar}
                  badge={bloque.etiqueta}
                  title={bloque.encabezado}
                  subtitle={bloque.subtitulo}
                  primaryCta={
                    primaryHref && bloque.botonPrimarioTexto
                      ? {
                          label: bloque.botonPrimarioTexto,
                          href: primaryHref,
                          isExternal: isExternalUrl(primaryHref),
                          isWhatsApp: isWhatsAppUrl(primaryHref),
                        }
                      : null
                  }
                  secondaryCta={
                    secondaryHref && bloque.botonSecundarioTexto
                      ? {
                          label: bloque.botonSecundarioTexto,
                          href: secondaryHref,
                          isExternal: isExternalUrl(secondaryHref),
                          isWhatsApp: isWhatsAppUrl(secondaryHref),
                        }
                      : null
                  }
                  image={portadaImage}
                  elementosPortada={resolvedElements}
                />
              )
              break
            }

            blockNode = (
              <section
                key={`portada-${idx}`}
                className="hamsco-section hamsco-section-warm border-b border-[var(--hamsco-sand)]"
              >
                <div className="hamsco-container">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    <div className="lg:col-span-7 space-y-5">{heroCopy}</div>

                    <div className="lg:col-span-5">
                      <div className="hamsco-card-static overflow-hidden aspect-[4/3] bg-white">
                        <img
                          src={portadaImage.url}
                          alt={portadaImage.alt}
                          width={960}
                          height={720}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )
            break
          }

          case 'contenido':
            if (bloque.estilo === 'aviso') {
              blockNode = (
                <section
                  id={isImmersive ? `contenido-hamsco-${idx}` : undefined}
                  data-hamsco-box-section={isImmersive ? 'true' : undefined}
                  key={`contenido-${idx}`}
                  className={
                    isImmersive
                      ? 'hamsco-home-section-full flex flex-col justify-center bg-[var(--hamsco-canvas)] border-b border-[var(--hamsco-sand)] py-8 sm:py-10 lg:py-6'
                      : 'py-8'
                  }
                >
                  <div className="hamsco-container">
                    <div className="hamsco-card-static p-6 sm:p-8 bg-[var(--hamsco-surface-warm)] border-[var(--hamsco-amber)]/45 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[var(--hamsco-amber-soft)]/80 text-[var(--hamsco-amber-deep)] flex items-center justify-center shrink-0 border border-[var(--hamsco-amber)]/35">
                        <Info className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="space-y-1.5 text-sm sm:text-base [&>div>p:last-child]:mb-0">
                        {bloque.encabezado ? (
                          <h2 className="!text-base sm:!text-lg">{bloque.encabezado}</h2>
                        ) : null}
                        <RichText content={bloque.cuerpo} />
                      </div>
                    </div>
                  </div>
                </section>
              )
              break
            }

            blockNode = (
              <section
                id={isImmersive ? `contenido-hamsco-${idx}` : undefined}
                data-hamsco-box-section={isImmersive ? 'true' : undefined}
                key={`contenido-${idx}`}
                className={
                  isImmersive
                    ? 'hamsco-home-section-full flex flex-col justify-center bg-white border-b border-[var(--hamsco-sand)] py-8 sm:py-10 lg:py-6'
                    : 'hamsco-section'
                }
              >
                <div className="hamsco-container max-w-4xl space-y-4">
                  <div className={isImmersive ? 'hamsco-card-static p-6 sm:p-8 bg-[#FFFDF9] space-y-4' : 'space-y-5'}>
                    {bloque.encabezado ? <h2>{bloque.encabezado}</h2> : null}
                    <RichText content={bloque.cuerpo} />
                  </div>
                </div>
              </section>
            )
            break

          case 'metricas':
            if (!bloque.elementos.length) break
            blockNode = (
              <section
                key={`metricas-${idx}`}
                className="hamsco-section hamsco-section-warm border-b border-[var(--hamsco-sand)]"
              >
                <div className="hamsco-container grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {bloque.elementos.map((m, i) => (
                    <div key={`${m.etiqueta}-${i}`} className="hamsco-card-static p-5">
                      <p className="font-display text-2xl sm:text-3xl text-[var(--hamsco-amber-deep)] tabular-nums">
                        {m.valor}
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] mt-1">
                        {m.etiqueta}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )
            break

          case 'pilares': {
            if (!bloque.elementos.length) break
            if (isImmersive) {
              blockNode = (
                <PillarsForkliftSection
                  key={`pilares-${idx}`}
                  badge={bloque.etiqueta}
                  heading={bloque.encabezado}
                  subtitle={bloque.subtitulo}
                  items={bloque.elementos.map((p) => {
                    const resolved = p.enlaceUrl
                      ? resolveActionUrl(p.enlaceUrl, waUrl, settings.whatsappNumber)
                      : null
                    return {
                      etiqueta: p.etiqueta,
                      titulo: p.titulo,
                      descripcion: p.descripcion,
                      enlaceTexto: p.enlaceTexto,
                      enlaceUrl: resolved,
                      isExternal: resolved ? isExternalUrl(resolved) : false,
                    }
                  })}
                />
              )
              break
            }

            const hasLinks = bloque.elementos.some((el) => Boolean(el.enlaceUrl))
            const gridClass = getPilaresGridClass(bloque.elementos.length, hasLinks)
            blockNode = (
              <section
                key={`pilares-${idx}`}
                className="hamsco-section bg-white border-b border-[var(--hamsco-sand)]/70"
              >
                <div className="hamsco-container space-y-8">
                  {bloque.etiqueta || bloque.encabezado || bloque.subtitulo ? (
                    <div className="max-w-2xl space-y-2.5">
                      {bloque.etiqueta ? <span className="hamsco-badge">{bloque.etiqueta}</span> : null}
                      {bloque.encabezado ? <h2>{bloque.encabezado}</h2> : null}
                      {bloque.subtitulo ? (
                        <p className="text-sm sm:text-base text-[var(--hamsco-ink-muted)] leading-relaxed">
                          {bloque.subtitulo}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                  <div className={`grid ${gridClass} gap-5`}>
                    {bloque.elementos.map((p, i) => {
                      const linkHref = p.enlaceUrl
                        ? resolveActionUrl(p.enlaceUrl, waUrl, settings.whatsappNumber)
                        : null
                      const cardIllustration =
                        p.imagen ||
                        resolveContextualMascot(
                          `${p.enlaceUrl || ''} ${p.titulo}`,
                          i,
                          p.etiqueta,
                        )
                      return (
                        <div key={`${p.titulo}-${i}`} className="hamsco-card overflow-hidden flex flex-col">
                          <div className="aspect-[16/10] bg-[var(--hamsco-surface-warm)] border-b border-[var(--hamsco-sand)]/70 overflow-hidden">
                            <img
                              src={cardIllustration.url}
                              alt={cardIllustration.alt}
                              width={960}
                              height={720}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-5 sm:p-6 flex flex-col flex-1">
                            {p.etiqueta ? (
                              <span className="hamsco-badge self-start mb-2.5">{p.etiqueta}</span>
                            ) : (
                              <CheckCircle2 className="w-5 h-5 text-[var(--hamsco-amber-deep)] mb-2.5" />
                            )}
                            <h3 className="text-lg sm:text-xl mb-2">{p.titulo}</h3>
                            <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed flex-1">
                              {p.descripcion}
                            </p>
                            {linkHref ? (
                              <div className="pt-4 mt-4 border-t border-[var(--hamsco-sand)]/60">
                                {isExternalUrl(linkHref) ? (
                                  <a
                                    href={linkHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hamsco-link text-sm"
                                  >
                                    <span>{p.enlaceTexto || 'Más información'}</span>
                                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                  </a>
                                ) : (
                                  <Link href={linkHref} className="hamsco-link text-sm">
                                    <span>{p.enlaceTexto || 'Ver detalle'}</span>
                                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                  </Link>
                                )}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            )
            break
          }

          case 'pasos': {
            if (!bloque.elementos.length) break
            if (isImmersive) {
              blockNode = (
                <ProcessShippingNotesSection
                  key={`pasos-${idx}`}
                  badge={bloque.etiqueta}
                  heading={bloque.encabezado}
                  subtitle={bloque.subtitulo}
                  steps={bloque.elementos.map((s, i) => {
                    const stepImg =
                      s.imagen || resolveContextualMascot(s.titulo, i, s.descripcion)
                    return {
                      numero: s.numero || String(i + 1).padStart(2, '0'),
                      titulo: s.titulo,
                      descripcion: s.descripcion,
                      imageUrl: stepImg.url,
                      imageAlt: stepImg.alt,
                    }
                  })}
                />
              )
              break
            }

            const gridClass = getPasosGridClass(bloque.elementos.length)
            blockNode = (
              <section
                key={`pasos-${idx}`}
                className="hamsco-section hamsco-section-warm border-y border-[var(--hamsco-sand)]"
              >
                <div className="hamsco-container space-y-8">
                  {bloque.etiqueta || bloque.encabezado || bloque.subtitulo ? (
                    <div className="max-w-2xl space-y-2.5">
                      {bloque.etiqueta ? <span className="hamsco-badge">{bloque.etiqueta}</span> : null}
                      {bloque.encabezado ? <h2>{bloque.encabezado}</h2> : null}
                      {bloque.subtitulo ? (
                        <p className="text-sm sm:text-base text-[var(--hamsco-ink-muted)] leading-relaxed">
                          {bloque.subtitulo}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                  <div className={`grid ${gridClass} gap-5`}>
                    {bloque.elementos.map((s, i) => {
                      const stepImg =
                        s.imagen || resolveContextualMascot(s.titulo, i, s.descripcion)
                      return (
                        <div key={`${s.titulo}-${i}`} className="hamsco-card-static overflow-hidden flex flex-col">
                          <div className="relative aspect-[16/10] bg-[var(--hamsco-surface-warm)] border-b border-[var(--hamsco-sand)]/70 overflow-hidden">
                            <img
                              src={stepImg.url}
                              alt={stepImg.alt}
                              width={960}
                              height={720}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[var(--hamsco-amber)] text-[var(--hamsco-ink-strong)] font-display text-xs tabular-nums shadow-sm">
                              {s.numero || String(i + 1).padStart(2, '0')}
                            </span>
                          </div>
                          <div className="p-5 flex flex-col flex-1">
                            <h3 className="text-base sm:text-lg mb-1.5">{s.titulo}</h3>
                            <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
                              {s.descripcion}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            )
            break
          }

          case 'lotesDestacados': {
            const filtered = bloque.soloDestacados ? lots.filter((l) => l.featured) : lots
            const visibleLots = filtered.slice(0, bloque.limite || 6)
            if (isImmersive) {
              blockNode = (
                <FeaturedInventorySlider
                  key={`lotes-${idx}`}
                  badge={bloque.etiqueta}
                  heading={bloque.encabezado}
                  subtitle={bloque.subtitulo}
                  lots={visibleLots}
                  whatsappNumber={settings.whatsappNumber}
                  ctaLabel="Ver todos los lotes"
                />
              )
              break
            }
            if (!visibleLots.length) break
            blockNode = (
              <section
                key={`lotes-${idx}`}
                className="hamsco-section hamsco-section-warm border-y border-[var(--hamsco-sand)]"
              >
                <div className="hamsco-container">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                    <div className="max-w-2xl">
                      {bloque.etiqueta ? (
                        <span className="hamsco-badge mb-3">{bloque.etiqueta}</span>
                      ) : null}
                      <h2>{bloque.encabezado}</h2>
                      {bloque.subtitulo ? (
                        <p className="text-sm sm:text-base text-[var(--hamsco-ink-muted)] mt-2">
                          {bloque.subtitulo}
                        </p>
                      ) : null}
                    </div>
                    <Link
                      href="/catalogo"
                      className="hamsco-btn-outline text-sm self-start md:self-auto"
                    >
                      <span>Ver todos los lotes</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleLots.map((lot) => (
                      <LotCard key={lot.id} lot={lot} whatsappNumber={settings.whatsappNumber} />
                    ))}
                  </div>
                </div>
              </section>
            )
            break
          }

          case 'testimonios': {
            const visible = testimonials.slice(0, bloque.limite || 6)
            if (!visible.length) break
            if (isImmersive) {
              blockNode = (
                <ReviewsPurchaseOrderSlider
                  key={`testimonios-${idx}`}
                  badge={bloque.etiqueta}
                  heading={bloque.encabezado}
                  testimonials={visible}
                />
              )
              break
            }

            blockNode = (
              <section key={`testimonios-${idx}`} className="hamsco-section">
                <div className="hamsco-container">
                  <div className="max-w-2xl mb-10">
                    {bloque.etiqueta ? (
                      <span className="hamsco-badge mb-3">{bloque.etiqueta}</span>
                    ) : null}
                    <h2>{bloque.encabezado}</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visible.map((t) => (
                      <blockquote key={t.id} className="hamsco-card p-6 flex flex-col m-0">
                        <div
                          className="flex items-center gap-1 text-[var(--hamsco-amber-deep)] mb-3"
                          aria-label={`Calificación ${t.rating} de 5`}
                        >
                          {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map(
                            (_, i) => (
                              <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />
                            ),
                          )}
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
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              </section>
            )
            break
          }

          case 'preguntasFrecuentes': {
            const customItems: FaqItem[] = (bloque.elementosPersonalizados ?? []).map(
              (item, itemIdx) => ({
                id: `custom-faq-${idx}-${itemIdx}`,
                question: item.pregunta,
                answer: item.respuesta,
                topic: getFallbackOption('faq-topic', 'compras'),
              }),
            )
            const filteredFaqs =
              customItems.length > 0
                ? customItems
                : bloque.tema && bloque.tema !== 'todos'
                  ? faqs.filter((f) => f.topic.slug === bloque.tema)
                  : faqs
            const visibleFaqs =
              customItems.length > 0
                ? filteredFaqs
                : filteredFaqs.slice(0, isImmersive ? Math.min(5, bloque.limite || 5) : bloque.limite || 6)
            if (!visibleFaqs.length) break
            blockNode = (
              <section
                id={isImmersive ? 'faqs-hamsco' : undefined}
                data-hamsco-box-section={isImmersive ? 'true' : undefined}
                key={`faqs-${idx}`}
                className={
                  isImmersive
                    ? 'hamsco-home-section-full flex flex-col justify-center bg-white border-b border-[var(--hamsco-sand)] py-8 sm:py-10 lg:py-6'
                    : 'hamsco-section hamsco-section-warm border-t border-[var(--hamsco-sand)]'
                }
              >
                <div className="hamsco-container">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                    <div className="lg:col-span-4 space-y-3">
                      <div>
                        {bloque.etiqueta ? (
                          <span className="hamsco-badge mb-2">{bloque.etiqueta}</span>
                        ) : null}
                        <h2 className={isImmersive ? '!text-[clamp(1.3rem,2.1vw,1.85rem)]' : ''}>
                          {bloque.encabezado}
                        </h2>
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
                    </div>
                    <div className="lg:col-span-8">
                      <FaqAccordion items={visibleFaqs} includeJsonLd />
                    </div>
                  </div>
                </div>
              </section>
            )
            break
          }

          case 'llamadoAccion': {
            const isNavy = bloque.tema !== 'claro'
            const href = bloque.botonTexto
              ? resolveActionUrl(
                  bloque.botonUrl,
                  waUrl,
                  settings.whatsappNumber,
                  bloque.mensajeWhatsapp,
                )
              : null
            const secondaryHref = bloque.botonSecundarioTexto
              ? resolveActionUrl(
                  bloque.botonSecundarioUrl,
                  waUrl,
                  settings.whatsappNumber,
                  bloque.mensajeWhatsapp,
                )
              : null

            blockNode = (
              <section
                id={isHomePage ? 'cierre-hamsco' : undefined}
                key={`cta-${idx}`}
                className={`${isHomePage ? 'hamsco-home-section ' : ''}${
                  isNavy
                    ? 'hamsco-navy-surface border-b border-white/10'
                    : 'hamsco-section hamsco-section-warm border-y border-[var(--hamsco-sand)]'
                }`}
              >
                <div className="hamsco-container py-10 md:py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 max-w-3xl">
                    <div className="w-36 sm:w-44 aspect-[4/3] shrink-0 rounded-2xl overflow-hidden bg-[var(--hamsco-surface-warm)] border border-[var(--hamsco-sand)]/80 shadow-sm">
                      <img
                        src={MASCOT_ILLUSTRATIONS.cierre.url}
                        alt={MASCOT_ILLUSTRATIONS.cierre.alt}
                        width={MASCOT_ILLUSTRATIONS.cierre.width}
                        height={MASCOT_ILLUSTRATIONS.cierre.height}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-3">
                      {isNavy ? (
                        <BrandLogo
                          variant="negative"
                          customSrc={settings.logoNegativeUrl}
                          height={42}
                          decorative
                        />
                      ) : null}
                      <h2 className={isNavy ? '!text-white' : ''}>{bloque.encabezado}</h2>
                      {bloque.descripcion ? (
                        <p
                          className={
                            isNavy
                              ? 'text-white/85 text-sm sm:text-base leading-relaxed'
                              : 'text-[var(--hamsco-ink-muted)] text-sm sm:text-base leading-relaxed'
                          }
                        >
                          {bloque.descripcion}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  {href || secondaryHref ? (
                    <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full sm:w-auto">
                      {href && bloque.botonTexto ? (
                        isExternalUrl(href) ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={
                              isWhatsAppUrl(href) ? 'hamsco-btn-whatsapp' : 'hamsco-btn-primary'
                            }
                          >
                            {isWhatsAppUrl(href) ? (
                              <MessageCircle className="w-5 h-5" aria-hidden="true" />
                            ) : null}
                            <span>{bloque.botonTexto}</span>
                          </a>
                        ) : (
                          <Link href={href} className="hamsco-btn-primary">
                            <span>{bloque.botonTexto}</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </Link>
                        )
                      ) : null}
                      {secondaryHref && bloque.botonSecundarioTexto ? (
                        isExternalUrl(secondaryHref) ? (
                          <a
                            href={secondaryHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={
                              isWhatsAppUrl(secondaryHref)
                                ? 'hamsco-btn-whatsapp'
                                : 'hamsco-btn-outline'
                            }
                          >
                            {isWhatsAppUrl(secondaryHref) ? (
                              <MessageCircle className="w-5 h-5" aria-hidden="true" />
                            ) : null}
                            <span>{bloque.botonSecundarioTexto}</span>
                          </a>
                        ) : (
                          <Link
                            href={secondaryHref}
                            className={isNavy ? 'hamsco-btn-primary' : 'hamsco-btn-outline'}
                          >
                            <span>{bloque.botonSecundarioTexto}</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </Link>
                        )
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </section>
            )
            break
          }

          case 'formulario':
            if (!bloque.formulario || typeof bloque.formulario !== 'object') break
            blockNode = (
              <section
                key={`form-${idx}`}
                className={isHomePage ? 'hamsco-home-section py-8' : 'hamsco-section'}
              >
                <div className="hamsco-container max-w-3xl space-y-5">
                  {bloque.etiqueta ? <span className="hamsco-badge">{bloque.etiqueta}</span> : null}
                  {bloque.encabezado ? <h2>{bloque.encabezado}</h2> : null}
                  {bloque.introduccion ? (
                    <p className="text-sm sm:text-base text-[var(--hamsco-ink-muted)]">
                      {bloque.introduccion}
                    </p>
                  ) : null}
                  <DynamicCmsForm form={bloque.formulario as CmsFormConfig} />
                </div>
              </section>
            )
            break

          default:
            blockNode = null
        }

        return (
          <React.Fragment key={`section-wrap-${idx}`}>
            {blockNode}
            {isImmersive &&
            alwaysIncludeSocialAndReviews &&
            !hasTestimonialsBlock &&
            testimonials.length > 0 &&
            idx === socialInsertAfterIdx ? (
              <ReviewsPurchaseOrderSlider
                badge="Prueba social real"
                heading="Órdenes verificadas de nuestros clientes"
                testimonials={testimonials}
              />
            ) : null}
            {isImmersive && idx === socialInsertAfterIdx ? (
              <SocialShippingBoxesSection settings={settings} />
            ) : null}
          </React.Fragment>
        )
      })}
    </>
  )

  return isImmersive ? <HomeScrollShell>{renderedSections}</HomeScrollShell> : renderedSections
}
