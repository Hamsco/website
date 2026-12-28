import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Search } from 'lucide-react'
import React from 'react'

import { MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import { searchSite, type SearchResultItem } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Buscar en Hamsco',
  description: 'Busca pallets, lotes, categorías, preguntas frecuentes y documentos legales en Hamsco Store México.',
}

export const dynamic = 'force-dynamic'

const COLLECTION_LABELS: Record<SearchResultItem['collection'], string> = {
  lotes: 'Lote / Pallet',
  categorias: 'Categoría',
  paginas: 'Página',
  'preguntas-frecuentes': 'Pregunta frecuente',
}

export default async function BuscarPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q = '' } = await searchParams
  const trimmed = q.trim()
  const results = trimmed ? await searchSite(trimmed) : []

  return (
    <section className="hamsco-section hamsco-section-warm min-h-[70vh]">
      <div className="hamsco-container max-w-4xl space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-2.5">
            <h1>Buscar pallets, categorías y ayuda</h1>
            <p className="text-sm sm:text-base text-[var(--hamsco-ink-muted)]">
              Encuentra lotes por origen, categoría o dudas sobre envíos y facturación.
            </p>
          </div>
          <div className="md:col-span-4 flex md:justify-end">
            <div className="w-40 aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--hamsco-sand)] bg-white">
              <img
                src={MASCOT_ILLUSTRATIONS.inspeccion.url}
                alt={MASCOT_ILLUSTRATIONS.inspeccion.alt}
                width={MASCOT_ILLUSTRATIONS.inspeccion.width}
                height={MASCOT_ILLUSTRATIONS.inspeccion.height}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <form action="/buscar" method="get" className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--hamsco-ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              name="q"
              defaultValue={trimmed}
              placeholder="Ej. Costco, herramientas, envío, factura..."
              aria-label="Término de búsqueda"
              className="hamsco-input !pl-10 bg-white"
            />
          </div>
          <button type="submit" className="hamsco-btn-primary">
            Buscar
          </button>
        </form>

        {trimmed ? (
          <div className="space-y-4">
            <p className="text-sm text-[var(--hamsco-ink-muted)] tabular-nums">
              {results.length === 0
                ? `Sin resultados para “${trimmed}”.`
                : `${results.length} resultado${results.length === 1 ? '' : 's'} para “${trimmed}”`}
            </p>

            {results.length > 0 ? (
              <div className="space-y-3">
                {results.map((item) => (
                  <Link
                    key={`${item.collection}-${item.id}`}
                    href={item.href}
                    className="hamsco-card p-5 flex items-start justify-between gap-4 hover:border-[var(--hamsco-amber-deep)] transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="hamsco-badge">{COLLECTION_LABELS[item.collection]}</span>
                        {item.origin ? (
                          <span className="text-xs font-semibold uppercase text-[var(--hamsco-blue-slate)]">
                            {item.origin}
                          </span>
                        ) : null}
                      </div>
                      <h2 className="text-lg">{item.title}</h2>
                      {item.summary ? (
                        <p className="text-sm text-[var(--hamsco-ink-muted)] line-clamp-2">
                          {item.summary}
                        </p>
                      ) : null}
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--hamsco-blue-slate)] shrink-0 mt-1" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="hamsco-card-static p-8 text-center bg-white space-y-4">
                <div className="mx-auto w-44 aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--hamsco-sand)] bg-[var(--hamsco-surface-warm)]">
                  <img
                    src={MASCOT_ILLUSTRATIONS.catalogo.url}
                    alt={MASCOT_ILLUSTRATIONS.catalogo.alt}
                    width={MASCOT_ILLUSTRATIONS.catalogo.width}
                    height={MASCOT_ILLUSTRATIONS.catalogo.height}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-sm text-[var(--hamsco-ink-muted)]">
                  Prueba otra palabra clave o explora todo el catálogo disponible.
                </p>
                <Link href="/catalogo" className="hamsco-btn-primary text-sm">
                  Explorar catálogo
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="hamsco-card-static p-6 bg-white flex flex-col sm:flex-row items-center gap-6">
            <div className="w-40 aspect-[4/3] shrink-0 rounded-2xl overflow-hidden border border-[var(--hamsco-sand)] bg-[var(--hamsco-surface-warm)]">
              <img
                src={MASCOT_ILLUSTRATIONS.catalogo.url}
                alt={MASCOT_ILLUSTRATIONS.catalogo.alt}
                width={MASCOT_ILLUSTRATIONS.catalogo.width}
                height={MASCOT_ILLUSTRATIONS.catalogo.height}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-3 text-center sm:text-left">
              <p className="font-display text-base text-[var(--hamsco-ink-strong)]">
                Accesos rápidos del catálogo
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                {['Costco', 'Amazon', 'Walmart', 'Hogar', 'Tecnología', 'CFDI'].map((term) => (
                  <Link
                    key={term}
                    href={`/buscar?q=${encodeURIComponent(term)}`}
                    className="hamsco-pill text-xs min-h-[40px]"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
