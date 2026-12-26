import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import React from 'react'

import { RichText } from '@/components/RichText'
import { getLegalPageBySlug } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const page = await getLegalPageBySlug(slug)
  if (!page) return { title: 'Documento legal' }
  const ogImage = page.meta?.image?.url
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description || page.summary || undefined,
    ...(ogImage ? { openGraph: { images: [{ url: ogImage }] } } : {}),
  }
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const page = await getLegalPageBySlug(slug)

  if (!page) {
    notFound()
  }

  return (
    <section className="hamsco-section hamsco-section-warm min-h-[70vh]">
      <div className="hamsco-container max-w-3xl space-y-6">
        <Link href="/" className="hamsco-link text-sm">
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al inicio</span>
        </Link>

        <article className="hamsco-card p-7 sm:p-10 space-y-6">
          <header className="space-y-2 pb-5 border-b border-[var(--hamsco-sand)]">
            <span className="hamsco-badge">Información legal</span>
            <h1>{page.title}</h1>
            {page.summary ? (
              <p className="text-sm sm:text-base text-[var(--hamsco-ink-muted)]">{page.summary}</p>
            ) : null}
          </header>

          <RichText content={page.content} />
        </article>
      </div>
    </section>
  )
}
