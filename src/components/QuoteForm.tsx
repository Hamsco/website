'use client'

import { track } from '@vercel/analytics'
import Link from 'next/link'
import { CheckCircle2, ChevronDown, FileText, Mail, MessageCircle, Send } from 'lucide-react'
import React, { useEffect, useState } from 'react'

import type { CategoryItem } from '@/lib/fallback-data'
import type { CatalogOptionItem } from '@/lib/format'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'

interface QuoteFormProps {
  categories: CategoryItem[]
  modalities: CatalogOptionItem[]
  budgetRanges: CatalogOptionItem[]
  whatsappNumber: string
  defaultLotReference?: string
  defaultCategory?: string
  defaultPostalCode?: string
  defaultModality?: string
}

interface FieldErrors {
  name?: string
  phone?: string
  email?: string
  postalCode?: string
  modality?: string
  privacyAccepted?: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DRAFT_KEY = 'hamsco_quote_draft_v1'

export function QuoteForm({
  categories,
  modalities,
  budgetRanges,
  whatsappNumber,
  defaultLotReference = '',
  defaultCategory = '',
  defaultPostalCode = '',
  defaultModality = '',
}: QuoteFormProps) {
  const normalizedInitialCategory = (() => {
    if (!defaultCategory) return ''
    const match = categories.find(
      (c) =>
        c.slug.toLowerCase() === defaultCategory.toLowerCase() ||
        c.name.toLowerCase() === defaultCategory.toLowerCase(),
    )
    return match ? match.slug : ''
  })()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [postalCode, setPostalCode] = useState(defaultPostalCode.replace(/\D/g, '').slice(0, 5))
  const [modality, setModality] = useState(defaultModality)
  const [budgetRange, setBudgetRange] = useState('')
  const [categoryInterest, setCategoryInterest] = useState(normalizedInitialCategory)
  const [requiresInvoice, setRequiresInvoice] = useState(defaultModality === 'institucional')
  const [companyName, setCompanyName] = useState('')
  const [estimatedVolume, setEstimatedVolume] = useState('')
  const [notes, setNotes] = useState('')
  const [showOptionalDetails, setShowOptionalDetails] = useState(Boolean(normalizedInitialCategory))
  /* Regla DESIGN.md: casilla de Política de Privacidad siempre desmarcada por defecto */
  const [privacyAccepted, setPrivacyAccepted] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [folio, setFolio] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  /* Restaura borrador no sensible de sessionStorage al volver de otra app/pestaña */
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY)
      if (!raw) return
      const draft = JSON.parse(raw) as Record<string, unknown>
      if (typeof draft.name === 'string' && draft.name) setName(draft.name)
      if (typeof draft.postalCode === 'string' && draft.postalCode && !defaultPostalCode) {
        setPostalCode(draft.postalCode.replace(/\D/g, '').slice(0, 5))
      }
      if (typeof draft.modality === 'string' && draft.modality && !defaultModality) {
        setModality(draft.modality)
      }
      if (typeof draft.budgetRange === 'string' && draft.budgetRange) {
        setBudgetRange(draft.budgetRange)
      }
      if (
        typeof draft.categoryInterest === 'string' &&
        draft.categoryInterest &&
        !normalizedInitialCategory
      ) {
        setCategoryInterest(draft.categoryInterest)
      }
      if (typeof draft.requiresInvoice === 'boolean' && !defaultModality) {
        setRequiresInvoice(draft.requiresInvoice)
      }
      if (typeof draft.companyName === 'string' && draft.companyName) {
        setCompanyName(draft.companyName)
      }
      if (typeof draft.estimatedVolume === 'string' && draft.estimatedVolume) {
        setEstimatedVolume(draft.estimatedVolume)
      }
      if (typeof draft.notes === 'string' && draft.notes) {
        setNotes(draft.notes)
        setShowOptionalDetails(true)
      }
    } catch {
      // Ignora storage bloqueado o corrupto
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (submitted) return
    try {
      window.sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          name,
          postalCode,
          modality,
          budgetRange,
          categoryInterest,
          requiresInvoice,
          companyName,
          estimatedVolume,
          notes,
        }),
      )
    } catch {
      // Ignora storage bloqueado
    }
  }, [
    submitted,
    name,
    postalCode,
    modality,
    budgetRange,
    categoryInterest,
    requiresInvoice,
    companyName,
    estimatedVolume,
    notes,
  ])

  const selectedBudgetLabel = budgetRanges.find((b) => b.slug === budgetRange)?.label
  const selectedModalityLabel = modalities.find((m) => m.slug === modality)?.label
  const selectedCategoryLabel = categories.find((c) => c.slug === categoryInterest)?.name

  const contextualWhatsAppUrl = buildWhatsAppUrlOrNull({
    phone: whatsappNumber,
    lotTitle: defaultLotReference || undefined,
    category: selectedCategoryLabel || undefined,
    budget: selectedBudgetLabel || undefined,
    postalCode: postalCode || undefined,
    requiresInvoice,
  })

  function validateSingleField(field: keyof FieldErrors): string | undefined {
    switch (field) {
      case 'name':
        return name.trim() ? undefined : 'Ingresa tu nombre o negocio.'
      case 'phone': {
        const digits = phone.replace(/[^\d]/g, '')
        if (!digits) return 'Ingresa tu número de WhatsApp o teléfono.'
        if (digits.length < 10 || digits.length > 13) {
          return 'Ingresa un teléfono válido de 10 dígitos (ej. 81 1234 5678).'
        }
        return undefined
      }
      case 'email': {
        const clean = email.trim()
        if (clean && !EMAIL_REGEX.test(clean)) {
          return 'Ingresa un correo electrónico válido (ej. ventas@negocio.mx).'
        }
        return undefined
      }
      case 'postalCode':
        return /^\d{5}$/.test(postalCode.trim())
          ? undefined
          : 'Ingresa un código postal mexicano de 5 dígitos (ej. 64000).'
      case 'modality':
        return modality ? undefined : 'Selecciona si compras mayoreo, menudeo o institucional.'
      case 'privacyAccepted':
        return privacyAccepted
          ? undefined
          : 'Debes aceptar la Política de Privacidad para enviar tu solicitud.'
    }
  }

  function handleBlur(field: keyof FieldErrors) {
    const msg = validateSingleField(field)
    setFieldErrors((prev) => ({ ...prev, [field]: msg }))
  }

  function validateForm(): FieldErrors {
    const errors: FieldErrors = {}
    const fields: (keyof FieldErrors)[] = [
      'name',
      'phone',
      'email',
      'postalCode',
      'modality',
      'privacyAccepted',
    ]
    for (const f of fields) {
      const msg = validateSingleField(f)
      if (msg) errors[f] = msg
    }
    return errors
  }

  function focusFirstInvalidField(errors: FieldErrors) {
    const fieldOrder: [keyof FieldErrors, string][] = [
      ['name', 'quote-name'],
      ['phone', 'quote-phone'],
      ['postalCode', 'quote-cp'],
      ['modality', 'quote-modality'],
      ['email', 'quote-email'],
      ['privacyAccepted', 'quote-privacy'],
    ]
    for (const [key, id] of fieldOrder) {
      if (errors[key]) {
        if (key === 'email') setShowOptionalDetails(true)
        const el = document.getElementById(id)
        if (el) {
          el.focus()
          el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        }
        break
      }
    }
  }

  function resetForm() {
    setName('')
    setPhone('')
    setEmail('')
    setPostalCode(defaultPostalCode.replace(/\D/g, '').slice(0, 5))
    setModality(defaultModality)
    setBudgetRange('')
    setCategoryInterest(normalizedInitialCategory)
    setRequiresInvoice(defaultModality === 'institucional')
    setCompanyName('')
    setEstimatedVolume('')
    setNotes('')
    setPrivacyAccepted(false)
    setFieldErrors({})
    setErrorMsg(null)
    setStatusMessage('')
    setFolio(null)
    setSubmitted(false)
    try {
      window.sessionStorage.removeItem(DRAFT_KEY)
    } catch {
      // Ignora
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMsg(null)

    const errors = validateForm()
    setFieldErrors(errors)
    const errorCount = Object.keys(errors).length
    if (errorCount > 0) {
      setStatusMessage(
        `Revisa ${errorCount === 1 ? '1 campo pendiente' : `${errorCount} campos pendientes`} antes de enviar.`,
      )
      focusFirstInvalidField(errors)
      return
    }

    setStatusMessage('')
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
          categoryInterest: selectedCategoryLabel || categoryInterest,
          lotReference: defaultLotReference,
          requiresInvoice,
          companyName: requiresInvoice ? companyName : undefined,
          estimatedVolume: requiresInvoice ? estimatedVolume : undefined,
          notes,
          privacyAccepted,
        }),
      })

      const rawText = await res.text()
      let data: {
        ok?: boolean
        storedInCms?: boolean
        folio?: string
        error?: string
      } = {}
      if (rawText) {
        try {
          data = JSON.parse(rawText) as typeof data
        } catch {
          data = {}
        }
      }

      if (!res.ok || data.storedInCms === false) {
        throw new Error(
          data.error || 'El registro de cotizaciones no está disponible en este momento.',
        )
      }

      try {
        window.sessionStorage.removeItem(DRAFT_KEY)
      } catch {
        // Ignora
      }
      track('quote_submitted', {
        modality,
        has_category: Boolean(categoryInterest),
        has_lot_reference: Boolean(defaultLotReference),
        requires_invoice: requiresInvoice,
      })
      setFolio(data.folio || null)
      setStatusMessage('Solicitud de cotización registrada correctamente.')
      setSubmitted(true)
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'El registro de cotizaciones no está disponible en este momento.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="hamsco-card-static p-7 bg-[var(--hamsco-surface-warm)] space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[var(--hamsco-amber-soft)] text-[var(--hamsco-amber-deep)] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-xl">¡Recibimos tu solicitud de cotización!</h3>
            {folio ? (
              <p className="text-xs font-semibold text-[var(--hamsco-blue-slate-text)] tabular-nums mt-0.5">
                Folio de seguimiento: {folio}
              </p>
            ) : null}
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-xl bg-white border border-[var(--hamsco-sand)] text-xs sm:text-sm">
          <div>
            <dt className="text-[var(--hamsco-ink-muted)]">Código postal</dt>
            <dd className="font-semibold text-[var(--hamsco-ink-strong)] tabular-nums">
              {postalCode}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--hamsco-ink-muted)]">Modalidad</dt>
            <dd className="font-semibold text-[var(--hamsco-ink-strong)]">
              {selectedModalityLabel || modality}
            </dd>
          </div>
          {defaultLotReference ? (
            <div className="sm:col-span-2">
              <dt className="text-[var(--hamsco-ink-muted)]">Lote referido</dt>
              <dd className="font-semibold text-[var(--hamsco-ink-strong)]">
                {defaultLotReference}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-[var(--hamsco-ink-muted)]">Facturación CFDI</dt>
            <dd className="font-semibold text-[var(--hamsco-ink-strong)]">
              {requiresInvoice ? 'Sí requerida (con desglose IVA)' : 'No solicitada'}
            </dd>
          </div>
          {selectedCategoryLabel ? (
            <div>
              <dt className="text-[var(--hamsco-ink-muted)]">Categoría</dt>
              <dd className="font-semibold text-[var(--hamsco-ink-strong)]">
                {selectedCategoryLabel}
              </dd>
            </div>
          ) : null}
        </dl>

        <p className="text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
          Siguiente paso: un asesor comercial de Hamsco revisará existencias vigentes y costo de flete a tu CP para contactarte en horario hábil por teléfono o correo.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          {contextualWhatsAppUrl ? (
            <a
              href={contextualWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hamsco-btn-whatsapp min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Continuar por WhatsApp</span>
            </a>
          ) : null}
          <button
            type="button"
            onClick={resetForm}
            className="hamsco-btn-outline text-sm min-h-[44px]"
          >
            Enviar otra consulta
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="hamsco-card-static p-6 sm:p-8 space-y-5">
      <div aria-live="polite" className="sr-only">
        {statusMessage}
      </div>

      {/* 4 campos esenciales para iniciar cotización sin sobrecarga */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="quote-name"
            className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1.5"
          >
            Nombre o negocio *
          </label>
          <input
            id="quote-name"
            type="text"
            required
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'quote-name-err' : undefined}
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }))
            }}
            onBlur={() => handleBlur('name')}
            placeholder="Ej. Ana López"
            className="hamsco-input"
          />
          {fieldErrors.name ? (
            <p id="quote-name-err" className="text-[13px] font-semibold text-[#8A3E00] mt-1">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="quote-phone"
            className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1.5"
          >
            WhatsApp / Teléfono (10 dígitos) *
          </label>
          <input
            id="quote-phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? 'quote-phone-err' : undefined}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/[^\d\s()+-]/g, ''))
              if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: undefined }))
            }}
            onBlur={() => handleBlur('phone')}
            placeholder="Ej. 81 1234 5678"
            className="hamsco-input tabular-nums"
          />
          {fieldErrors.phone ? (
            <p id="quote-phone-err" className="text-[13px] font-semibold text-[#8A3E00] mt-1">
              {fieldErrors.phone}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="quote-cp"
            className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1.5"
          >
            Código postal de entrega *
          </label>
          <input
            id="quote-cp"
            type="text"
            required
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={5}
            pattern="[0-9]{5}"
            title="Ingresa un código postal mexicano de 5 dígitos"
            aria-invalid={Boolean(fieldErrors.postalCode)}
            aria-describedby={fieldErrors.postalCode ? 'quote-cp-err' : undefined}
            value={postalCode}
            onChange={(e) => {
              setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 5))
              if (fieldErrors.postalCode) {
                setFieldErrors((prev) => ({ ...prev, postalCode: undefined }))
              }
            }}
            onBlur={() => handleBlur('postalCode')}
            placeholder="Ej. 64000"
            className="hamsco-input tabular-nums"
          />
          {fieldErrors.postalCode ? (
            <p id="quote-cp-err" className="text-[13px] font-semibold text-[#8A3E00] mt-1">
              {fieldErrors.postalCode}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="quote-modality"
            className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1.5"
          >
            Modalidad de compra *
          </label>
          <select
            id="quote-modality"
            required
            aria-invalid={Boolean(fieldErrors.modality)}
            aria-describedby={fieldErrors.modality ? 'quote-modality-err' : undefined}
            value={modality}
            onChange={(e) => {
              const nextMod = e.target.value
              setModality(nextMod)
              if (nextMod === 'institucional') {
                setRequiresInvoice(true)
              }
              if (fieldErrors.modality) {
                setFieldErrors((prev) => ({ ...prev, modality: undefined }))
              }
            }}
            onBlur={() => handleBlur('modality')}
            className="hamsco-input"
          >
            <option value="">Selecciona una modalidad</option>
            {modalities.map((opt) => (
              <option key={opt.slug} value={opt.slug}>
                {opt.label}
              </option>
            ))}
          </select>
          {fieldErrors.modality ? (
            <p id="quote-modality-err" className="text-[13px] font-semibold text-[#8A3E00] mt-1">
              {fieldErrors.modality}
            </p>
          ) : null}
        </div>
      </div>

      {/* CFDI con área táctil >= 44px y divulgación progresiva B2B */}
      <div className="rounded-lg bg-[var(--hamsco-canvas)] border border-[var(--hamsco-sand)] px-3.5 py-2 space-y-3">
        <label
          htmlFor="quote-cfdi"
          className="flex items-center gap-3 cursor-pointer min-h-[44px] text-sm font-semibold text-[var(--hamsco-ink-strong)]"
        >
          <input
            id="quote-cfdi"
            type="checkbox"
            checked={requiresInvoice}
            onChange={(e) => setRequiresInvoice(e.target.checked)}
            className="w-5 h-5 accent-[var(--hamsco-blue-slate-text)] shrink-0"
          />
          <FileText
            className="w-4 h-4 text-[var(--hamsco-blue-slate-text)] shrink-0"
            aria-hidden="true"
          />
          <span>Requiero factura fiscal (CFDI)</span>
        </label>

        {requiresInvoice ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 pt-2 border-t border-[var(--hamsco-sand)]/70">
            <div>
              <label
                htmlFor="quote-company"
                className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1"
              >
                Empresa o Razón Social (opcional)
              </label>
              <input
                id="quote-company"
                type="text"
                autoComplete="organization"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ej. Comercializadora Norte S.A."
                className="hamsco-input min-h-[44px]"
              />
            </div>
            <div>
              <label
                htmlFor="quote-volume"
                className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1"
              >
                Volumen estimado (opcional)
              </label>
              <input
                id="quote-volume"
                type="text"
                value={estimatedVolume}
                onChange={(e) => setEstimatedVolume(e.target.value)}
                placeholder="Ej. 3 pallets mensuales"
                className="hamsco-input min-h-[44px]"
              />
            </div>
            <p className="sm:col-span-2 text-xs text-[var(--hamsco-ink-muted)]">
              Incluiremos el desglose exacto de IVA y requisitos fiscales (Constancia de Situación Fiscal / Uso CFDI) en tu cotización.
            </p>
          </div>
        ) : null}
      </div>

      {/* Divulgación progresiva para detalles opcionales */}
      <div className="border-t border-[var(--hamsco-sand)]/70 pt-3">
        <button
          type="button"
          aria-expanded={showOptionalDetails}
          onClick={() => setShowOptionalDetails((prev) => !prev)}
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-[var(--hamsco-blue-slate-text)] hover:underline"
        >
          <span>
            {showOptionalDetails
              ? 'Ocultar detalles opcionales'
              : 'Agregar detalles opcionales (correo, presupuesto, categoría, notas)'}
          </span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${showOptionalDetails ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {showOptionalDetails ? (
          <div className="pt-3 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quote-email"
                  className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1.5"
                >
                  Correo electrónico (opcional)
                </label>
                <input
                  id="quote-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'quote-email-err' : undefined}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }))
                    }
                  }}
                  onBlur={() => handleBlur('email')}
                  placeholder="correo@negocio.mx"
                  className="hamsco-input"
                />
                {fieldErrors.email ? (
                  <p id="quote-email-err" className="text-[13px] font-semibold text-[#8A3E00] mt-1">
                    {fieldErrors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="quote-budget"
                  className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1.5"
                >
                  Presupuesto aproximado (opcional)
                </label>
                <select
                  id="quote-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="hamsco-input tabular-nums"
                >
                  <option value="">Selecciona un rango</option>
                  {budgetRanges.map((opt) => (
                    <option key={opt.slug} value={opt.slug}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="quote-category"
                className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1.5"
              >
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
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quote-notes"
                className="block text-[13px] font-semibold text-[var(--hamsco-ink-strong)] mb-1.5"
              >
                Detalles adicionales (origen preferido, SKU o dudas de envío)
              </label>
              <textarea
                id="quote-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Busco 2 pallets de hogar Costco (HAM-COS-101) para envío a Monterrey..."
                className="hamsco-input resize-y"
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Privacidad: enlace separado del label del checkbox para evitar mis-taps móviles */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-start gap-3">
          <input
            id="quote-privacy"
            type="checkbox"
            checked={privacyAccepted}
            aria-invalid={Boolean(fieldErrors.privacyAccepted)}
            aria-describedby={fieldErrors.privacyAccepted ? 'quote-privacy-err' : undefined}
            onChange={(e) => {
              setPrivacyAccepted(e.target.checked)
              if (fieldErrors.privacyAccepted) {
                setFieldErrors((prev) => ({ ...prev, privacyAccepted: undefined }))
              }
            }}
            className="mt-1 w-5 h-5 accent-[var(--hamsco-blue-slate-text)] shrink-0 cursor-pointer"
            required
          />
          <div className="text-[13px] sm:text-sm text-[var(--hamsco-ink-muted)] leading-snug space-y-1">
            <label htmlFor="quote-privacy" className="cursor-pointer block">
              He leído y acepto la Política de Privacidad para recibir información comercial sobre mi cotización.
            </label>
            <Link
              href="/legal/privacidad"
              target="_blank"
              rel="noopener noreferrer"
              className="hamsco-link text-xs underline underline-offset-2 py-1"
            >
              Consultar Política de Privacidad (abre en nueva pestaña)
            </Link>
          </div>
        </div>
        {fieldErrors.privacyAccepted ? (
          <p id="quote-privacy-err" className="text-[13px] font-semibold text-[#8A3E00] pl-8">
            {fieldErrors.privacyAccepted}
          </p>
        ) : null}
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="text-sm font-semibold text-[#8A3E00] bg-[#FFF4DC] px-4 py-3 rounded-lg border border-[#B45404]/40 space-y-2"
        >
          <p>{errorMsg}</p>
          <div className="flex flex-wrap gap-4 pt-0.5 text-xs sm:text-sm">
            <a
              href={`mailto:ventas@hamsco.com.mx?subject=${encodeURIComponent(
                `Cotización HAMSCO${defaultLotReference ? ` — ${defaultLotReference}` : ''}`,
              )}&body=${encodeURIComponent(
                `Nombre: ${name}\nTeléfono: ${phone}\nCP: ${postalCode}\nModalidad: ${selectedModalityLabel || modality}\nCFDI: ${requiresInvoice ? 'Sí' : 'No'}`,
              )}`}
              className="inline-flex items-center gap-1.5 underline text-[#7A3600]"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Enviar por correo a ventas@hamsco.com.mx</span>
            </a>
            {contextualWhatsAppUrl ? (
              <a
                href={contextualWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 underline text-[#7A3600]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Enviar por WhatsApp</span>
              </a>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="hamsco-btn-primary flex-1 min-h-[46px] disabled:opacity-60"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>{submitting ? 'Enviando solicitud...' : 'Solicitar cotización'}</span>
        </button>

        {contextualWhatsAppUrl ? (
          <a
            href={contextualWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hamsco-btn-outline flex-1 min-h-[46px]"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Cotizar por WhatsApp</span>
          </a>
        ) : null}
      </div>
    </form>
  )
}
