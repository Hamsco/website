import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import React from 'react'

import { DynamicCmsForm, type CmsFormConfig } from '@/components/DynamicCmsForm'
import { RichText } from '@/components/RichText'
import { getPageBySlug, getRedirectForPath } from '@/lib/payload'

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
  const ogImage = page.meta?.image?.url || page.portada?.imagen?.url
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description || page.summary || undefined,
    ...(ogImage ? { openGraph: { images: [{ url: ogImage }] } } : {}),
  }
}

/**
 * Resuelve redirecciones de PayloadCMS (`redirects`) y páginas generales (`paginas`).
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

  return (
    <>
      <section className="hamsco-section hamsco-section-warm border-b border-[var(--hamsco-sand)]">
        <div className="hamsco-container max-w-4xl space-y-4">
          {page.portada?.etiqueta ? (
            <span className="hamsco-badge">{page.portada.etiqueta}</span>
          ) : null}
          <h1>{page.portada?.encabezado || page.title}</h1>
          {page.portada?.subtitulo || page.summary ? (
            <p className="text-base sm:text-lg text-[var(--hamsco-ink-muted)] leading-relaxed">
              {page.portada?.subtitulo || page.summary}
            </p>
          ) : null}
          {page.portada?.botonPrimarioTexto && page.portada?.botonPrimarioUrl ? (
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href={page.portada.botonPrimarioUrl} className="hamsco-btn-primary">
                <span>{page.portada.botonPrimarioTexto}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {page.portada.botonSecundarioTexto && page.portada.botonSecundarioUrl ? (
                <Link href={page.portada.botonSecundarioUrl} className="hamsco-btn-outline">
                  <span>{page.portada.botonSecundarioTexto}</span>
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {page.bloques.map((bloque, idx) => {
        if (bloque.blockType === 'contenido') {
          return (
            <section key={`contenido-${idx}`} className="hamsco-section">
              <div className="hamsco-container max-w-3xl">
                <RichText content={bloque.cuerpo} />
              </div>
            </section>
          )
        }

        if (bloque.blockType === 'metricas') {
          return (
            <section key={`metricas-${idx}`} className="hamsco-section hamsco-section-warm">
              <div className="hamsco-container grid grid-cols-2 lg:grid-cols-4 gap-4">
                {bloque.elementos.map((m, i) => (
                  <div
                    key={`${m.etiqueta}-${i}`}
                    className="bg-white rounded-[var(--radius-md)] border border-[var(--hamsco-sand)] p-5"
                  >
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
        }

        if (bloque.blockType === 'pilares') {
          return (
            <section key={`pilares-${idx}`} className="hamsco-section">
              <div className="hamsco-container space-y-6">
                {bloque.encabezado ? <h2>{bloque.encabezado}</h2> : null}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {bloque.elementos.map((p, i) => (
                    <div key={`${p.titulo}-${i}`} className="hamsco-card p-5 flex flex-col">
                      <CheckCircle2 className="w-5 h-5 text-[var(--hamsco-amber-deep)] mb-3" />
                      <h3 className="text-lg mb-2">{p.titulo}</h3>
                      <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
                        {p.descripcion}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )
        }

        if (bloque.blockType === 'pasos') {
          return (
            <section key={`pasos-${idx}`} className="hamsco-section hamsco-section-warm">
              <div className="hamsco-container space-y-6">
                {bloque.encabezado ? <h2>{bloque.encabezado}</h2> : null}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {bloque.elementos.map((s, i) => (
                    <div key={`${s.titulo}-${i}`} className="hamsco-card p-6 flex flex-col">
                      <span className="font-display text-3xl text-[var(--hamsco-amber)] tabular-nums mb-3">
                        {s.numero || String(i + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-lg mb-2">{s.titulo}</h3>
                      <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
                        {s.descripcion}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )
        }

        if (bloque.blockType === 'llamadoAccion') {
          const isNavy = bloque.tema !== 'claro'
          return (
            <section
              key={`cta-${idx}`}
              className={isNavy ? 'hamsco-navy-surface' : 'hamsco-section hamsco-section-warm'}
            >
              <div className="hamsco-container py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <h2 className={isNavy ? '!text-white' : ''}>{bloque.encabezado}</h2>
                  {bloque.descripcion ? (
                    <p className={isNavy ? 'text-white/85 text-sm sm:text-base' : 'text-[var(--hamsco-ink-muted)] text-sm sm:text-base'}>
                      {bloque.descripcion}
                    </p>
                  ) : null}
                </div>
                {bloque.botonTexto && bloque.botonUrl ? (
                  <Link href={bloque.botonUrl} className="hamsco-btn-primary shrink-0">
                    <span>{bloque.botonTexto}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : null}
              </div>
            </section>
          )
        }

        if (
          bloque.blockType === 'formulario' &&
          bloque.formulario &&
          typeof bloque.formulario === 'object'
        ) {
          return (
            <section key={`form-${idx}`} className="hamsco-section">
              <div className="hamsco-container max-w-3xl space-y-5">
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
        }

        return null
      })}
    </>
  )
}
