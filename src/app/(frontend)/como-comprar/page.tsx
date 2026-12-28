import type { Metadata } from 'next'
import React from 'react'

import { HomeHeroSection } from '@/components/home/HomeHeroSection'
import { HomeScrollShell } from '@/components/home/HomeScrollShell'
import { PillarsForkliftSection } from '@/components/home/PillarsForkliftSection'
import { ProcessShippingNotesSection } from '@/components/home/ProcessShippingNotesSection'
import { ReviewsPurchaseOrderSlider } from '@/components/home/ReviewsPurchaseOrderSlider'
import { SocialShippingBoxesSection } from '@/components/home/SocialShippingBoxesSection'
import { getHowToBuyIllustration, MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import { getHomePageData, getSiteSettings, getTestimonials } from '@/lib/payload'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Cómo Comprar y Envíos',
  description:
    'Conoce cómo comprar pallets, saldos y liquidaciones en Hamsco Store México: fotos reales, cotización por código postal y envíos a todo México.',
}

export const dynamic = 'force-dynamic'

export default async function ComoComprarPage() {
  const [home, settings, testimonials] = await Promise.all([
    getHomePageData(),
    getSiteSettings(),
    getTestimonials(),
  ])

  const waUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: 'Hola Hamsco, quiero conocer el proceso de compra y envío para mi código postal.',
  })

  return (
    <HomeScrollShell>
      {/* 1. Portada interactiva Cómo Comprar (100vh) */}
      <HomeHeroSection
        fitBelowHeader
        scrollTargetId="proceso-simple"
        badge="Guía comercial y logística"
        title="Cómo comprar pallets y lotes en Hamsco"
        subtitle="Proceso claro en 4 pasos: revisas condición y evidencia real, cotizamos flete exacto a tu código postal y te acompañamos hasta tu entrega."
        primaryCta={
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
        secondaryCta={{
          label: 'Ver catálogo',
          href: '/catalogo',
        }}
        image={MASCOT_ILLUSTRATIONS.envios}
        elementosPortada={[
          { blockType: 'destacado', texto: 'Envío por CP o recolección' },
          { blockType: 'destacado', texto: 'Evidencia antes de pagar' },
          { blockType: 'destacado', texto: 'Posventa humana directa' },
          { blockType: 'indicadorScroll', texto: 'Ver pasos' },
        ]}
      />

      {/* 2. Pasos estilo notas de envío de paquetería (100vh) */}
      <ProcessShippingNotesSection
        badge="Proceso simple"
        heading="Tu compra paso a paso"
        guideHref="/cotizar"
        guideLabel="Cotizar con mi CP"
        steps={home.howToBuySteps.map((step, idx) => {
          const stepVisual = getHowToBuyIllustration(idx)
          return {
            numero: step.stepNumber,
            titulo: step.title,
            descripcion: step.description,
            imageUrl: stepVisual.url,
            imageAlt: stepVisual.alt,
          }
        })}
      />

      {/* 3. Pilares de servicio estilo pallets con montacargas (100vh) */}
      <PillarsForkliftSection
        badge="Garantía operativa"
        heading="Nuestros 4 pilares de servicio"
        items={home.pillars.map((pillar) => ({
          titulo: pillar.title,
          descripcion: pillar.description,
        }))}
      />

      {/* 4. Prueba social real estilo Órdenes de Compra (100vh) */}
      {testimonials.length > 0 ? (
        <ReviewsPurchaseOrderSlider
          badge="Prueba social real"
          heading="Clientes que ya recibieron su lote"
          testimonials={testimonials}
        />
      ) : null}

      {/* 5. Síguenos en redes sociales: cajas de envío + embeds (100vh) */}
      <SocialShippingBoxesSection settings={settings} />
    </HomeScrollShell>
  )
}
