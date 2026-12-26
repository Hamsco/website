'use client'

import Link from 'next/link'
import { CheckCircle2, MessageCircle, Send } from 'lucide-react'
import React, { useState } from 'react'

import type { CategoryItem } from '@/lib/fallback-data'
import type { CatalogOptionItem } from '@/lib/format'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

interface QuoteFormProps {
  categories: CategoryItem[]
  modalities: CatalogOptionItem[]
  budgetRanges: CatalogOptionItem[]
  whatsappNumber: string
  defaultLotReference?: string
  defaultCategory?: string
}

export function QuoteForm({
  categories,
  modalities,
  budgetRanges,
  whatsappNumber,
  defaultLotReference = '',
  defaultCategory = '',
}: QuoteFormProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [modality, setModality] = useState(modalities[0]?.slug || 'mayoreo')
  const [budgetRange, setBudgetRange] = useState(
    budgetRanges[1]?.slug || budgetRanges[0]?.slug || '10k-25k',
  )
  const [categoryInterest, setCategoryInterest] = useState(defaultCategory)
  const [notes, setNotes] = useState('')
  /* Regla DESIGN.md: casilla de Política de Privacidad siempre desmarcada por defecto */
  const [privacyAccepted, setPrivacyAccepted] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const selectedBudgetLabel = budgetRanges.find((b) => b.slug === budgetRange)?.label

  const contextualWhatsAppUrl = buildWhatsAppUrl({
    phone: whatsappNumber,
    lotTitle: defaultLotReference || undefined,
    category: categoryInterest || undefined,
    budget: selectedBudgetLabel || undefined,
    postalCode: postalCode || undefined,
  })

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMsg(null)

    if (!privacyAccepted) {
      setErrorMsg('Debes aceptar la Política de Privacidad para enviar tu cotización.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          postalCode,
          modality,
          budgetRange,
          categoryInterest,
          lotReference: defaultLotReference,
          notes,
          privacyAccepted,
        }),
      })

      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo enviar la solicitud.')
      }
      setSubmitted(true)
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al registrar tu solicitud. Puedes cotizar directo por WhatsApp.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="hamsco-card p-7 bg-[var(--hamsco-surface-warm)] text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[var(--hamsco-amber-soft)] text-[var(--hamsco-amber-deep)] mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-xl">¡Recibimos tu solicitud de cotización!</h3>
        <p className="text-sm text-[var(--hamsco-ink-muted)] max-w-md mx-auto">
          Un asesor de Hamsco revisará disponibilidad y envío para el CP{' '}
          <strong className="tabular-nums text-[var(--hamsco-ink-strong)]">{postalCode}</strong>. Si quieres fotos y video real ahora mismo, continúa por WhatsApp:
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href={contextualWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hamsco-btn-whatsapp"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Continuar por WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false)
              setPrivacyAccepted(false)
            }}
            className="hamsco-btn-outline text-sm"
          >
            Enviar otra consulta
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="hamsco-card p-6 sm:p-8 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="quote-name" className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5">
            Nombre completo *
          </label>
          <input
            id="quote-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Ana López"
            className="hamsco-input"
          />
        </div>

        <div>
          <label htmlFor="quote-phone" className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5">
            WhatsApp / Teléfono *
          </label>
          <input
            id="quote-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10 dígitos (ej. 81 1234 5678)"
            className="hamsco-input tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="quote-email" className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5">
            Correo electrónico (opcional)
          </label>
          <input
            id="quote-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@negocio.mx"
            className="hamsco-input"
          />
        </div>

        <div>
          <label htmlFor="quote-cp" className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5">
            Código postal de entrega *
          </label>
          <input
            id="quote-cp"
            type="text"
            required
            inputMode="numeric"
            maxLength={5}
            pattern="[0-9]{5}"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
            placeholder="Ej. 64000"
            className="hamsco-input tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="quote-modality" className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5">
            Modalidad de compra
          </label>
          <select
            id="quote-modality"
            value={modality}
            onChange={(e) => setModality(e.target.value)}
            className="hamsco-input"
          >
            {modalities.map((opt) => (
              <option key={opt.slug} value={opt.slug}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="quote-budget" className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5">
            Presupuesto aproximado
          </label>
          <select
            id="quote-budget"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className="hamsco-input tabular-nums"
          >
            {budgetRanges.map((opt) => (
              <option key={opt.slug} value={opt.slug}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="quote-category" className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5">
          Categoría de interés
        </label>
        <select
          id="quote-category"
          value={categoryInterest}
          onChange={(e) => setCategoryInterest(e.target.value)}
          className="hamsco-input"
        >
          <option value="">Cualquier categoría / Recomiéndenme</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="quote-notes" className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5">
          Detalles adicionales (origen preferido, cantidad de pallets, factura)
        </label>
        <textarea
          id="quote-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ej. Busco 2 pallets de hogar Costco para envío a Monterrey..."
          className="hamsco-input resize-y"
        />
      </div>

      <div className="flex items-start gap-3 pt-1">
        <input
          id="quote-privacy"
          type="checkbox"
          checked={privacyAccepted}
          onChange={(e) => setPrivacyAccepted(e.target.checked)}
          className="mt-1 w-4 h-4 accent-[var(--hamsco-blue-slate)] shrink-0"
          required
        />
        <label htmlFor="quote-privacy" className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] leading-snug">
          He leído y acepto la{' '}
          <Link href="/legal/privacidad" className="hamsco-link text-xs sm:text-sm">
            Política de Privacidad
          </Link>{' '}
          para recibir información comercial sobre mi cotización.
        </label>
      </div>

      {errorMsg ? (
        <p role="alert" className="text-sm font-semibold text-[var(--hamsco-amber-deep)] bg-[var(--hamsco-amber-soft)]/40 px-4 py-2.5 rounded-lg border border-[var(--hamsco-amber-deep)]/30">
          {errorMsg}
        </p>
      ) : null}

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="hamsco-btn-primary flex-1 disabled:opacity-60"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>{submitting ? 'Enviando solicitud...' : 'Solicitar cotización'}</span>
        </button>

        <a
          href={contextualWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hamsco-btn-whatsapp flex-1"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>Cotizar directo por WhatsApp</span>
        </a>
      </div>
    </form>
  )
}
