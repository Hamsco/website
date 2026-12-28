'use client'

import { HelpCircle, Search } from 'lucide-react'
import React, { useMemo, useState } from 'react'

import type { FaqItem } from '@/lib/fallback-data'
import { FaqAccordion } from '../FaqAccordion'

interface FaqExplorerSectionProps {
  faqs: FaqItem[]
}

/**
 * Explorador interactivo de Preguntas Frecuentes (100vh sin invadir header):
 * - Filtro por tema + buscador instantáneo + acordeón con JSON-LD
 */
export function FaqExplorerSection({ faqs }: FaqExplorerSectionProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>('todos')
  const [query, setQuery] = useState('')

  const topics = useMemo(() => {
    const map = new Map<string, string>()
    faqs.forEach((f) => {
      if (f.topic?.slug && f.topic?.label) {
        map.set(f.topic.slug, f.topic.label)
      }
    })
    return Array.from(map.entries()).map(([slug, label]) => ({ slug, label }))
  }, [faqs])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return faqs.filter((f) => {
      if (selectedTopic !== 'todos' && f.topic.slug !== selectedTopic) return false
      if (q) {
        const text = `${f.question} ${f.answer} ${f.topic.label}`.toLowerCase()
        if (!text.includes(q)) return false
      }
      return true
    })
  }, [faqs, selectedTopic, query])

  return (
    <section
      id="preguntas-explorador"
      data-hamsco-box-section="true"
      aria-label="Centro de preguntas frecuentes"
      className="hamsco-home-section-full flex flex-col justify-between bg-white border-b border-[var(--hamsco-sand)]"
    >
      <div className="hamsco-container flex-1 flex flex-col justify-between py-8 sm:py-9 lg:py-6 min-h-0 gap-4">
        {/* Cabecera + filtros */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 shrink-0">
          <div className="space-y-2">
            <span className="hamsco-badge">
              <HelpCircle className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)]" aria-hidden="true" />
              <span>Centro de respuestas</span>
            </span>
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filtrar preguntas por tema">
              <button
                type="button"
                role="tab"
                aria-selected={selectedTopic === 'todos'}
                onClick={() => setSelectedTopic('todos')}
                className={`hamsco-pill !text-xs !py-1.5 !px-3 ${
                  selectedTopic === 'todos' ? 'hamsco-pill-active' : ''
                }`}
              >
                Todos ({faqs.length})
              </button>
              {topics.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  role="tab"
                  aria-selected={selectedTopic === t.slug}
                  onClick={() => setSelectedTopic(t.slug)}
                  className={`hamsco-pill !text-xs !py-1.5 !px-3 ${
                    selectedTopic === t.slug ? 'hamsco-pill-active' : ''
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <label htmlFor="faq-search" className="sr-only">
              Buscar en preguntas frecuentes
            </label>
            <Search
              className="w-4 h-4 text-[var(--hamsco-ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar duda (ej. CFDI, flete, CP)..."
              className="hamsco-input !py-2 !pl-9 !text-xs sm:!text-sm"
            />
          </div>
        </div>

        {/* Panel de acordeón sin trampa de scroll anidado en móvil */}
        <div className="flex-1 min-h-0 lg:overflow-y-auto lg:pr-1">
          <div className="hamsco-card-static p-4 sm:p-6 bg-[#FFFDF9]">
            {filtered.length > 0 ? (
              <FaqAccordion items={filtered} includeJsonLd />
            ) : (
              <div className="py-10 text-center space-y-2">
                <p className="font-display text-base text-[var(--hamsco-ink-strong)]">
                  Sin coincidencias para “{query}”
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopic('todos')
                    setQuery('')
                  }}
                  className="hamsco-link text-sm cursor-pointer"
                >
                  Mostrar todas las preguntas
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
