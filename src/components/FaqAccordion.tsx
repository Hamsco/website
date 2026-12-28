'use client'

import { ChevronDown } from 'lucide-react'
import React, { useEffect, useId, useState } from 'react'

import type { FaqItem } from '@/lib/fallback-data'

interface FaqAccordionProps {
  items: FaqItem[]
  includeJsonLd?: boolean
}

/**
 * Acordeón FAQ oficial DESIGN.md §6.4:
 * - Bordes inferiores #D9C2BC
 * - Primera pregunta abierta por defecto solo en desktop (>=768px) para mantener móvil compacto
 * - Paneles siempre montados con `hidden={!isOpen}` para que aria-controls resuelva siempre
 * - Compatible con marcado estructurado FAQPage (JSON-LD)
 */
export function FaqAccordion({ items, includeJsonLd = true }: FaqAccordionProps) {
  const baseId = useId()
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  useEffect(() => {
    if (items.length === 0) return
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
      setOpenIndex((prev) => (prev === null ? 0 : prev))
    }
  }, [items.length])

  const jsonLd = includeJsonLd
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      }
    : null

  return (
    <div>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}

      <div className="divide-y divide-[var(--hamsco-sand)] border-t border-b border-[var(--hamsco-sand)]">
        {items.map((faq, idx) => {
          const isOpen = openIndex === idx
          const panelId = `${baseId}-panel-${idx}`
          const buttonId = `${baseId}-btn-${idx}`
          return (
            <div key={faq.id} className="py-1">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full py-4 flex items-center justify-between gap-4 text-left group"
              >
                <span className="font-semibold text-base text-[var(--hamsco-ink-strong)] group-hover:text-[var(--hamsco-amber-deep)] transition-colors">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-[var(--hamsco-amber-deep)] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="pb-5 pr-8 text-sm sm:text-base text-[var(--hamsco-ink)] leading-relaxed"
              >
                {faq.answer}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
