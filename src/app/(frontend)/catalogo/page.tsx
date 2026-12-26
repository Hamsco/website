import type { Metadata } from 'next'
import React from 'react'

import { CatalogExplorer } from '@/components/CatalogExplorer'
import { getCatalogOptions, getCategories, getLots, getSiteSettings } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Catálogo de Pallets y Lotes',
  description:
    'Explora pallets, saldos y liquidaciones disponibles de Costco, Amazon y Walmart para mayoreo, menudeo y clientes institucionales en México.',
}

export const dynamic = 'force-dynamic'

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ origen?: string; modalidad?: string; categoria?: string }>
}) {
  const params = await searchParams
  const [lots, categories, origins, modalities, settings] = await Promise.all([
    getLots(),
    getCategories(),
    getCatalogOptions('origin'),
    getCatalogOptions('modality'),
    getSiteSettings(),
  ])

  return (
    <section className="hamsco-section hamsco-section-warm min-h-[70vh]">
      <div className="hamsco-container space-y-8">
        <div className="max-w-3xl space-y-3">
          <span className="hamsco-badge">Inventario activo</span>
          <h1>Catálogo de pallets, cajas y liquidaciones</h1>
          <p className="text-base text-[var(--hamsco-ink-muted)]">
            Filtra por origen comercial, modalidad de compra o categoría. Cada lote incluye fotos y video real del almacén antes de cerrar compra.
          </p>
        </div>

        <CatalogExplorer
          lots={lots}
          categories={categories}
          origins={origins}
          modalities={modalities}
          whatsappNumber={settings.whatsappNumber}
          initialOrigin={params.origen || 'todos'}
          initialModality={params.modalidad || 'todos'}
          initialCategory={params.categoria || 'todos'}
        />
      </div>
    </section>
  )
}
