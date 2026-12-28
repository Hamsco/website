import type { Metadata } from 'next'
import React from 'react'

import { FaqExplorerSection } from '@/components/home/FaqExplorerSection'
import { HomeHeroSection } from '@/components/home/HomeHeroSection'
import { HomeScrollShell } from '@/components/home/HomeScrollShell'
import { ReviewsPurchaseOrderSlider } from '@/components/home/ReviewsPurchaseOrderSlider'
import { SocialShippingBoxesSection } from '@/components/home/SocialShippingBoxesSection'
import { MASCOT_ILLUSTRATIONS } from '@/lib/mascot-illustrations'
import { getFaqs, getSiteSettings, getTestimonials } from '@/lib/payload'
import { buildWhatsAppUrlOrNull } from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Preguntas Frecuentes',
  description:
    'Respuestas claras sobre origen de lotes, fotos reales, envíos a todo México, facturación y compras de mayoreo y menudeo en Hamsco Store México.',
}

export const dynamic = 'force-dynamic'

export default async function FaqsPage() {
  const [faqs, settings, testimonials] = await Promise.all([
    getFaqs(),
    getSiteSettings(),
    getTestimonials(),
  ])

  const waUrl = buildWhatsAppUrlOrNull({
    phone: settings.whatsappNumber,
    defaultMessage: 'Hola Hamsco, tengo una duda antes de realizar mi compra.',
  })

  return (
    <HomeScrollShell>
      {/* 1. Portada interactiva FAQs (100vh) */}
      <HomeHeroSection
        fitBelowHeader
        scrollTargetId="preguntas-explorador"
        badge="Transparencia operativa"
        title="Preguntas frecuentes"
        subtitle="Todo sobre pallets de Costco, Amazon y Walmart, envíos por código postal, condiciones de lote y facturación CFDI."
        primaryCta={{
          label: 'Ver respuestas',
          href: '#preguntas-explorador',
        }}
        secondaryCta={
          waUrl
            ? {
                label: 'Escribir por WhatsApp',
                href: waUrl,
                isExternal: true,
                isWhatsApp: true,
              }
            : {
                label: 'Solicitar cotización',
                href: '/cotizar',
              }
        }
        image={MASCOT_ILLUSTRATIONS.soporte}
        elementosPortada={[
          { blockType: 'destacado', texto: 'Compras y lotes' },
          { blockType: 'destacado', texto: 'Envíos por CP' },
          { blockType: 'destacado', texto: 'Facturación CFDI' },
          { blockType: 'indicadorScroll', texto: 'Explorar dudas' },
        ]}
      />

      {/* 2. Explorador filtrable de preguntas (100vh) */}
      <FaqExplorerSection faqs={faqs} />

      {/* 3. Prueba social real estilo Órdenes de Compra (100vh) */}
      {testimonials.length > 0 ? (
        <ReviewsPurchaseOrderSlider
          badge="Prueba social real"
          heading="Experiencia de compradores en México"
          testimonials={testimonials}
        />
      ) : null}

      {/* 4. Síguenos en redes sociales: cajas de envío + embeds (100vh) */}
      <SocialShippingBoxesSection settings={settings} />
    </HomeScrollShell>
  )
}
