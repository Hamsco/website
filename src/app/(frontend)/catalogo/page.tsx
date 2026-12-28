import type { Metadata } from 'next'
import React from 'react'

import { CatalogExplorer } from '@/components/CatalogExplorer'
import { HomeHeroSection } from '@/components/home/HomeHeroSection'
import { HomeScrollShell } from '@/components/home/HomeScrollShell'
import { ReviewsPurchaseOrderSlider } from '@/components/home/ReviewsPurchaseOrderSlider'
import { SocialShippingBoxesSection } from '@/components/home/SocialShippingBoxesSection'
import { MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import {
  getCatalogOptions,
  getCategories,
  getLots,
  getSiteSettings,
  getTestimonials,
} from '@/lib/payload'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Catálogo de Pallets y Lotes',
  description:
    'Explora pallets, cajas y liquidaciones disponibles de Costco, Amazon y Walmart por condición, modalidad y categoría en México.',
}

export const dynamic = 'force-dynamic'

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{
    origen?: string
    modalidad?: string
    categoria?: string
    condicion?: string
    q?: string
  }>
}) {
  const params = await searchParams
  const [lots, categories, origins, modalities, conditions, settings, testimonials] =
    await Promise.all([
      getLots(),
      getCategories(),
      getCatalogOptions('origin'),
      getCatalogOptions('modality'),
      getCatalogOptions('condition'),
      getSiteSettings(),
      getTestimonials(),
    ])

  const waUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: settings.whatsappDefaultMessage,
  })

  return (
    <HomeScrollShell>
      {/* 1. Portada interactiva Catálogo (100vh sin invadir header) */}
      <HomeHeroSection
        fitBelowHeader
        scrollTargetId="catalogo-explorador"
        badge="Inventario activo · CFDI disponible"
        title="Catálogo de pallets, cajas y liquidaciones"
        subtitle="Filtra por origen, condición, modalidad o categoría. Precios de referencia más envío cotizado a tu código postal."
        primaryCta={{
          label: 'Explorar lotes',
          href: '#catalogo-explorador',
        }}
        secondaryCta={
          waUrl
            ? {
                label: 'Cotizar por WhatsApp',
                href: waUrl,
                isExternal: true,
                isWhatsApp: true,
              }
            : {
                label: 'Solicitar cotización',
                href: '/cotizar',
              }
        }
        image={MASCOT_ILLUSTRATIONS.catalogo}
        elementosPortada={[
          { blockType: 'destacado', texto: 'Costco · Amazon · Walmart' },
          { blockType: 'destacado', texto: 'Condición declarada' },
          { blockType: 'indicadorScroll', texto: 'Ver lotes' },
        ]}
      />

      {/* 2. Explorador interactivo con slider de 3 pallets (100vh) */}
      <CatalogExplorer
        lots={lots}
        categories={categories}
        origins={origins}
        modalities={modalities}
        conditions={conditions}
        whatsappNumber={settings.whatsappNumber}
        initialOrigin={params.origen || 'todos'}
        initialModality={params.modalidad || 'todos'}
        initialCategory={params.categoria || 'todos'}
        initialCondition={params.condicion || 'todos'}
        initialQuery={params.q || ''}
      />

      {/* 3. Prueba social real: slider de reseñas estilo Órdenes de Compra */}
      {testimonials.length > 0 ? (
        <ReviewsPurchaseOrderSlider
          badge="Prueba social real"
          heading="Órdenes verificadas de nuestros clientes"
          testimonials={testimonials}
        />
      ) : null}

      {/* 4. Síguenos en redes sociales (cajas de envío desde Payload + embeds) */}
      <SocialShippingBoxesSection settings={settings} />
    </HomeScrollShell>
  )
}
