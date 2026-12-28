import { NextResponse } from 'next/server'

import { getPayloadClient } from '@/lib/payload'

export const maxDuration = 30

interface QuotePayload {
  name?: string
  phone?: string
  email?: string
  postalCode?: string
  modality?: string
  budgetRange?: string
  categoryInterest?: string
  lotReference?: string
  requiresInvoice?: boolean
  companyName?: string
  estimatedVolume?: string
  notes?: string
  privacyAccepted?: boolean
}

const VALID_MODALITIES = new Set(['mayoreo', 'menudeo', 'institucional'])
const VALID_BUDGETS = new Set(['menos-10k', '10k-25k', '25k-60k', 'mas-60k'])
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuotePayload

    const nombre = body.name?.trim() || ''
    const telefono = body.phone?.trim() || ''
    const telefonoDigits = telefono.replace(/[^\d]/g, '')
    const correo = body.email?.trim() || ''
    const codigoPostal = body.postalCode?.trim() || ''
    const modalidadRaw = body.modality?.trim() || ''

    if (!nombre || !telefono || !codigoPostal) {
      return NextResponse.json(
        { error: 'Nombre, teléfono/WhatsApp y código postal son obligatorios.' },
        { status: 400 },
      )
    }

    if (telefonoDigits.length < 10 || telefonoDigits.length > 13) {
      return NextResponse.json(
        { error: 'Ingresa un número de teléfono o WhatsApp válido de 10 dígitos.' },
        { status: 400 },
      )
    }

    if (correo && !EMAIL_REGEX.test(correo)) {
      return NextResponse.json(
        { error: 'Ingresa un correo electrónico válido (ej. ventas@negocio.mx).' },
        { status: 400 },
      )
    }

    if (!/^\d{5}$/.test(codigoPostal)) {
      return NextResponse.json(
        { error: 'Ingresa un código postal válido de 5 dígitos.' },
        { status: 400 },
      )
    }

    if (!VALID_MODALITIES.has(modalidadRaw)) {
      return NextResponse.json(
        { error: 'Selecciona una modalidad de compra (mayoreo, menudeo o institucional).' },
        { status: 400 },
      )
    }

    if (body.privacyAccepted !== true) {
      return NextResponse.json(
        { error: 'Debes aceptar la Política de Privacidad para continuar.' },
        { status: 400 },
      )
    }

    const payload = await getPayloadClient()

    if (!payload) {
      return NextResponse.json(
        {
          ok: false,
          storedInCms: false,
          error:
            'El registro de cotizaciones no está disponible temporalmente. Intenta de nuevo en unos minutos o escríbenos a ventas@hamsco.com.mx.',
        },
        { status: 503 },
      )
    }

    let categoriaId: number | undefined
    if (body.categoryInterest?.trim()) {
      try {
        const catRes = await payload.find({
          collection: 'categorias',
          limit: 1,
          where: {
            or: [
              { nombre: { equals: body.categoryInterest.trim() } },
              { slug: { equals: body.categoryInterest.trim() } },
            ],
          },
        })
        if (catRes.docs[0]) categoriaId = Number(catRes.docs[0].id)
      } catch {
        // Opcional
      }
    }

    let loteId: number | undefined
    const lotRef = body.lotReference?.trim()
    if (lotRef) {
      try {
        const lotRes = await payload.find({
          collection: 'lotes',
          limit: 1,
          where: {
            or: [{ titulo: { like: lotRef } }, { sku: { equals: lotRef } }],
          },
        })
        if (lotRes.docs[0]) loteId = Number(lotRes.docs[0].id)
      } catch {
        // Opcional
      }
    }

    const modalidad = modalidadRaw as 'mayoreo' | 'menudeo' | 'institucional'

    const rangoPresupuesto =
      body.budgetRange && VALID_BUDGETS.has(body.budgetRange)
        ? (body.budgetRange as 'menos-10k' | '10k-25k' | '25k-60k' | 'mas-60k')
        : undefined

    const notasExtra = [
      body.requiresInvoice ? 'Facturación CFDI: Sí requerida' : '',
      body.companyName?.trim() ? `Empresa / Razón Social: ${body.companyName.trim()}` : '',
      body.estimatedVolume?.trim() ? `Volumen estimado: ${body.estimatedVolume.trim()}` : '',
      lotRef && !loteId ? `Lote referido: ${lotRef}` : '',
      body.notes?.trim() || '',
    ]
      .filter(Boolean)
      .join('\n')

    const created = await payload.create({
      collection: 'cotizaciones',
      overrideAccess: true,
      data: {
        nombre,
        telefono,
        correo: correo || undefined,
        codigoPostal,
        modalidad,
        rangoPresupuesto,
        categoria: categoriaId,
        lote: loteId,
        notas: notasExtra || undefined,
        aceptoPrivacidad: true,
        estado: 'nueva',
      },
    })

    const folio = `HAM-${String(created.id).padStart(4, '0')}`
    return NextResponse.json(
      { ok: true, storedInCms: true, quoteId: created.id, folio },
      { status: 201 },
    )
  } catch (error) {
    console.error('[api/quotes] Error al registrar cotización:', error)
    return NextResponse.json(
      { error: 'No se pudo procesar tu solicitud en este momento.' },
      { status: 500 },
    )
  }
}
