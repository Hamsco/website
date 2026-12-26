'use client'

import { CheckCircle2, Send } from 'lucide-react'
import React, { useState } from 'react'

import { RichText } from './RichText'

export interface CmsFormField {
  id?: string | null
  blockType: string
  name?: string
  label?: string | null
  required?: boolean | null
  defaultValue?: string | number | boolean | null
  options?: { label: string; value: string }[] | null
  message?: unknown
}

export interface CmsFormConfig {
  id: number | string
  title: string
  submitButtonLabel?: string | null
  confirmationType?: 'message' | 'redirect' | null
  confirmationMessage?: unknown
  fields?: CmsFormField[] | null
}

/**
 * Renderizador de formularios creados en PayloadCMS (@payloadcms/plugin-form-builder).
 * Envía los datos directamente a POST /api/form-submissions.
 */
export function DynamicCmsForm({ form }: { form: CmsFormConfig }) {
  const initialValues: Record<string, string | boolean> = {}
  for (const field of form.fields || []) {
    if (!field.name) continue
    if (field.blockType === 'checkbox') {
      initialValues[field.name] = false
    } else {
      initialValues[field.name] =
        field.defaultValue !== undefined && field.defaultValue !== null
          ? String(field.defaultValue)
          : ''
    }
  }

  const [values, setValues] = useState<Record<string, string | boolean>>(initialValues)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrorMsg(null)
    setSubmitting(true)

    try {
      const submissionData = Object.entries(values).map(([field, value]) => ({
        field,
        value: typeof value === 'boolean' ? (value ? 'true' : 'false') : value,
      }))

      const res = await fetch('/api/form-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form: form.id,
          submissionData,
        }),
      })

      if (!res.ok) {
        throw new Error('No se pudo enviar el formulario. Intenta nuevamente.')
      }
      setSubmitted(true)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al enviar el formulario.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="hamsco-card p-6 bg-[var(--hamsco-surface-warm)] space-y-3 text-center">
        <div className="w-11 h-11 rounded-full bg-[var(--hamsco-amber-soft)] text-[var(--hamsco-amber-deep)] mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-lg">Formulario enviado</h3>
        {form.confirmationMessage ? (
          <RichText content={form.confirmationMessage} />
        ) : (
          <p className="text-sm text-[var(--hamsco-ink-muted)]">
            Gracias por escribirnos. Nuestro equipo se pondrá en contacto contigo a la brevedad.
          </p>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="hamsco-card p-6 sm:p-8 space-y-4">
      {(form.fields || []).map((field, idx) => {
        const key = field.id || `${field.blockType}-${field.name || idx}`

        if (field.blockType === 'message') {
          return (
            <div key={key} className="text-sm text-[var(--hamsco-ink-muted)]">
              <RichText content={field.message} />
            </div>
          )
        }

        if (!field.name) return null
        const fieldName = field.name
        const fieldId = `cms-form-${form.id}-${fieldName}`
        const isRequired = Boolean(field.required)

        if (field.blockType === 'checkbox') {
          return (
            <div key={key} className="flex items-start gap-2.5">
              <input
                id={fieldId}
                type="checkbox"
                required={isRequired}
                checked={Boolean(values[fieldName])}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [fieldName]: e.target.checked }))
                }
                className="mt-1 w-4 h-4 accent-[var(--hamsco-blue-slate)]"
              />
              <label htmlFor={fieldId} className="text-sm text-[var(--hamsco-ink)]">
                {field.label || fieldName}
                {isRequired ? ' *' : ''}
              </label>
            </div>
          )
        }

        if (field.blockType === 'textarea') {
          return (
            <div key={key}>
              <label
                htmlFor={fieldId}
                className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5"
              >
                {field.label || fieldName}
                {isRequired ? ' *' : ''}
              </label>
              <textarea
                id={fieldId}
                rows={4}
                required={isRequired}
                value={String(values[fieldName] ?? '')}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [fieldName]: e.target.value }))
                }
                className="hamsco-input"
              />
            </div>
          )
        }

        if (field.blockType === 'select') {
          return (
            <div key={key}>
              <label
                htmlFor={fieldId}
                className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5"
              >
                {field.label || fieldName}
                {isRequired ? ' *' : ''}
              </label>
              <select
                id={fieldId}
                required={isRequired}
                value={String(values[fieldName] ?? '')}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [fieldName]: e.target.value }))
                }
                className="hamsco-input"
              >
                <option value="">Selecciona una opción</option>
                {(field.options || []).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )
        }

        const inputType =
          field.blockType === 'email'
            ? 'email'
            : field.blockType === 'number'
              ? 'number'
              : field.blockType === 'date'
                ? 'date'
                : 'text'

        return (
          <div key={key}>
            <label
              htmlFor={fieldId}
              className="block text-xs font-display text-[var(--hamsco-ink-strong)] mb-1.5"
            >
              {field.label || fieldName}
              {isRequired ? ' *' : ''}
            </label>
            <input
              id={fieldId}
              type={inputType}
              required={isRequired}
              value={String(values[fieldName] ?? '')}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, [fieldName]: e.target.value }))
              }
              className="hamsco-input"
            />
          </div>
        )
      })}

      {errorMsg ? (
        <p role="alert" className="text-sm font-semibold text-[var(--hamsco-amber-deep)]">
          {errorMsg}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="hamsco-btn-primary w-full disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        <span>{submitting ? 'Enviando...' : form.submitButtonLabel || 'Enviar'}</span>
      </button>
    </form>
  )
}
