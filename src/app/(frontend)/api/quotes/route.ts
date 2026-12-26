import { NextResponse } from 'next/server'

import { getPayloadClient } from '@/lib/payload'

interface QuotePayload {
  name?: string
  phone?: string
  email?: string
  postalCode?: string
  modality?: string
  budgetRange?: string
  categoryInterest?: string
  lotReference?: string
  notes?: string
  privacyAccepted?: boolean
}

const VALID_MODALITIES = new Set(['mayoreo', 'menudeo', 'institucional'])
const VALID_BUDGETS = new Set(['menos-10k', '10k-25k', '25k-60k', 'mas-60k'])

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuotePayload

    const nombre = body.name?.trim() || ''
    const telefono = body.phone?.trim() || ''
    const codigoPostal = body.postalCode?.trim() || ''

    if (!nombre || !telefono || !codigoPostal) {
      return NextResponse.json(
        { error: 'Nombre, teléfono/WhatsApp y código postal son obligatorios.' },
        { status: 400 },
      )
    }

    if (!/^\d{5}$/.test(codigoPostal)) {
      return NextResponse.json(
        { error: 'Ingresa un código postal válido de 5 dígitos.' },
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
    let storedInCms = false

    if (payload) {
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

      const modalidad =
        body.modality && VALID_MODALITIES.has(body.modality)
          ? (body.modality as 'mayoreo' | 'menudeo' | 'institucional')
          : 'mayoreo'

      const rangoPresupuesto =
        body.budgetRange && VALID_BUDGETS.has(body.budgetRange)
          ? (body.budgetRange as 'menos-10k' | '10k-25k' | '25k-60k' | 'mas-60k')
          : undefined

      const notasExtra = [
        lotRef && !loteId ? `Lote referido: ${lotRef}` : '',
        body.notes?.trim() || '',
      ]
        .filter(Boolean)
        .join('\n')

      await payload.create({
        collection: 'cotizaciones',
        overrideAccess: true,
        data: {
          nombre,
          telefono,
          correo: body.email?.trim() || undefined,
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
      storedInCms = true
    }

    return NextResponse.json({ ok: true, storedInCms }, { status: 201 })
  } catch (error) {
    console.error('[api/quotes] Error al registrar cotización:', error)
    return NextResponse.json(
      { error: 'No se pudo procesar tu solicitud en este momento.' },
      { status: 500 },
    )
  }
}
