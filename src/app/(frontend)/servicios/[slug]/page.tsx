import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { notFound, permanentRedirect } from 'next/navigation'
import React from 'react'

import { PageSections } from '@/components/PageSections'
import { getSiteUrl } from '@/lib/env'
import {
  getFaqs,
  getLots,
  getServicePageBySlug,
  getServicePages,
  getSiteSettings,
  getTestimonials,
} from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  if (slug === 'servicios') return {}

  const page = await getServicePageBySlug(slug)
  if (!page) return {}

  const portada = page.secciones.find((s) => s.blockType === 'portada')
  const ogImage =
    page.meta?.image?.url || (portada?.blockType === 'portada' ? portada.imagen?.url : undefined)

  return {
    title: page.meta?.title ? { absolute: page.meta.title } : page.title,
    description: page.meta?.description || page.summary || undefined,
    alternates: {
      canonical: `/servicios/${page.slug}`,
    },
    ...(ogImage ? { openGraph: { images: [{ url: ogImage }] } } : {}),
  }
}

export default async function ServicioSubpage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  if (slug === 'servicios') {
    permanentRedirect('/servicios')
  }

  const page = await getServicePageBySlug(slug)
  if (!page) {
    notFound()
  }

  const hasLots = page.secciones.some((s) => s.blockType === 'lotesDestacados')
  const hasGlobalFaqs = page.secciones.some(
    (s) => s.blockType === 'preguntasFrecuentes' && !s.elementosPersonalizados?.length,
  )

  const [settings, servicePages, lots, testimonials, faqs] = await Promise.all([
    getSiteSettings(),
    getServicePages(),
    hasLots ? getLots({ limit: 12 }) : Promise.resolve([]),
    getTestimonials(),
    hasGlobalFaqs ? getFaqs() : Promise.resolve([]),
  ])

  const subpages = servicePages.filter((p) => p.slug !== 'servicios')
  const siteUrl = getSiteUrl()

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Servicios',
        item: `${siteUrl}/servicios`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: page.title,
        item: `${siteUrl}/servicios/${page.slug}`,
      },
    ],
  }

  const contextNavBar = (
    <div className="bg-white/85 backdrop-blur-xs border-b border-[var(--hamsco-sand)]/80">
      <div className="hamsco-container py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <nav
          aria-label="Ruta de navegación"
          className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--hamsco-ink-muted)]"
        >
          <Link href="/" className="hover:text-[var(--hamsco-amber-deep)] transition-colors">
            Inicio
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <Link
            href="/servicios"
            className="hover:text-[var(--hamsco-amber-deep)] transition-colors"
          >
            Servicios
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[var(--hamsco-ink-strong)]">{page.title}</span>
        </nav>

        {subpages.length > 0 ? (
          <nav
            aria-label="Modalidades de servicio"
            className="hamsco-snap-strip gap-1.5 -mx-4 px-4 md:mx-0 md:px-0"
          >
            {subpages.map((item) => {
              const active = item.slug === page.slug
              return (
                <Link
                  key={item.slug}
                  href={`/servicios/${item.slug}`}
                  aria-current={active ? 'page' : undefined}
                  className={`hamsco-pill !text-[11px] !py-1 !px-3 snap-start shrink-0 ${
                    active ? 'hamsco-pill-active' : ''
                  }`}
                >
                  {item.title}
                </Link>
              )
            })}
          </nav>
        ) : null}
      </div>
    </div>
  )

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <PageSections
        secciones={page.secciones}
        settings={settings}
        lots={lots}
        testimonials={testimonials}
        faqs={faqs}
        pageSlug={page.slug}
        immersiveBoxes
        alwaysIncludeSocialAndReviews
        heroTopBar={contextNavBar}
      />
    </>
  )
}
