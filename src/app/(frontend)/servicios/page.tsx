import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { PageSections } from '@/components/PageSections'
import {
  getFaqs,
  getLots,
  getServicePageBySlug,
  getSiteSettings,
  getTestimonials,
} from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getServicePageBySlug('servicios')
  if (!page) return {}

  const portada = page.secciones.find((s) => s.blockType === 'portada')
  const ogImage =
    page.meta?.image?.url || (portada?.blockType === 'portada' ? portada.imagen?.url : undefined)

  return {
    title: page.meta?.title ? { absolute: page.meta.title } : page.title,
    description: page.meta?.description || page.summary || undefined,
    alternates: {
      canonical: '/servicios',
    },
    ...(ogImage ? { openGraph: { images: [{ url: ogImage }] } } : {}),
  }
}

export default async function ServiciosHubPage() {
  const page = await getServicePageBySlug('servicios')
  if (!page) {
    notFound()
  }

  const hasLots = page.secciones.some((s) => s.blockType === 'lotesDestacados')
  const hasGlobalFaqs = page.secciones.some(
    (s) => s.blockType === 'preguntasFrecuentes' && !s.elementosPersonalizados?.length,
  )

  const [settings, lots, testimonials, faqs] = await Promise.all([
    getSiteSettings(),
    hasLots ? getLots({ limit: 12 }) : Promise.resolve([]),
    getTestimonials(),
    hasGlobalFaqs ? getFaqs() : Promise.resolve([]),
  ])

  return (
    <PageSections
      secciones={page.secciones}
      settings={settings}
      lots={lots}
      testimonials={testimonials}
      faqs={faqs}
      pageSlug="servicios"
      immersiveBoxes
      alwaysIncludeSocialAndReviews
    />
  )
}
