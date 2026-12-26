'use client'

import { ChevronDown } from 'lucide-react'
import React, { useState } from 'react'

import type { FaqItem } from '@/lib/fallback-data'

interface FaqAccordionProps {
  items: FaqItem[]
  includeJsonLd?: boolean
}

/**
 * Acordeón FAQ oficial DESIGN.md:
 * - Bordes inferiores #D9C2BC
 * - Primera pregunta abierta por defecto
 * - Compatible con marcado estructurado FAQPage (JSON-LD)
 */
export function FaqAccordion({ items, includeJsonLd = true }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(items.length > 0 ? 0 : null)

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
          return (
            <div key={faq.id} className="py-1">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full py-4 flex items-center justify-between gap-4 text-left group"
              >
                <span className="font-display text-base sm:text-lg text-[var(--hamsco-ink-strong)] group-hover:text-[var(--hamsco-amber-deep)] transition-colors">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-[var(--hamsco-amber-deep)] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen ? (
                <div className="pb-5 pr-8 text-sm sm:text-base text-[var(--hamsco-ink)] leading-relaxed">
                  {faq.answer}
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
