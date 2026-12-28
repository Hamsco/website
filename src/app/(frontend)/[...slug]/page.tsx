import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import React from 'react'

import { PageSections } from '@/components/PageSections'
import {
  getFaqs,
  getLots,
  getPageBySlug,
  getRedirectForPath,
  getSiteSettings,
  getTestimonials,
} from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata> {
  const { slug } = await params
  if (slug.length !== 1) return {}
  const page = await getPageBySlug(slug[0])
  if (!page) return {}
  const portada = page.secciones.find((s) => s.blockType === 'portada')
  const ogImage = page.meta?.image?.url || (portada?.blockType === 'portada' ? portada.imagen?.url : undefined)
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description || page.summary || undefined,
    ...(ogImage ? { openGraph: { images: [{ url: ogImage }] } } : {}),
  }
}

/**
 * Resuelve redirecciones de PayloadCMS (`redirects`) y páginas compuestas por bloques (`paginas`).
 */
export default async function DynamicPageOrRedirect({
  params,
}: {
  params: Promise<{ slug: string[] }>
}) {
  const { slug } = await params
  const pathname = `/${slug.join('/')}`

  const match = await getRedirectForPath(pathname)
  if (match) {
    if (match.permanent) {
      permanentRedirect(match.destination)
    }
    redirect(match.destination)
  }

  if (slug.length !== 1) {
    notFound()
  }

  const page = await getPageBySlug(slug[0])
  if (!page) {
    notFound()
  }

  const hasLots = page.secciones.some((s) => s.blockType === 'lotesDestacados')
  const hasTestimonials = page.secciones.some((s) => s.blockType === 'testimonios')
  const hasFaqs = page.secciones.some((s) => s.blockType === 'preguntasFrecuentes')

  const [settings, lots, testimonials, faqs] = await Promise.all([
    getSiteSettings(),
    hasLots ? getLots({ limit: 12 }) : Promise.resolve([]),
    hasTestimonials ? getTestimonials() : Promise.resolve([]),
    hasFaqs ? getFaqs() : Promise.resolve([]),
  ])

  const hasPortada = page.secciones.some((s) => s.blockType === 'portada')

  return (
    <>
      {!hasPortada ? (
        <section className="hamsco-section hamsco-section-warm border-b border-[var(--hamsco-sand)]">
          <div className="hamsco-container max-w-4xl space-y-3">
            <h1>{page.title}</h1>
            {page.summary ? (
              <p className="text-base sm:text-lg text-[var(--hamsco-ink-muted)] leading-relaxed">
                {page.summary}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      <PageSections
        secciones={page.secciones}
        settings={settings}
        lots={lots}
        testimonials={testimonials}
        faqs={faqs}
        pageSlug={page.slug}
      />
    </>
  )
}
