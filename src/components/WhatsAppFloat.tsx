import { MessageCircle } from 'lucide-react'
import React from 'react'

import { buildWhatsAppUrl } from '@/lib/whatsapp'

interface WhatsAppFloatProps {
  phone: string
  defaultMessage: string
}

export function WhatsAppFloat({ phone, defaultMessage }: WhatsAppFloatProps) {
  const href = buildWhatsAppUrl({ phone, defaultMessage })

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Cotizar directamente por WhatsApp con Hamsco"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 px-4 py-3 rounded-full shadow-lg text-white font-display text-sm transition-transform hover:scale-105"
      style={{
        backgroundColor: 'var(--hamsco-whatsapp-deep)',
        boxShadow: '0 8px 24px rgba(18, 140, 126, 0.35)',
      }}
    >
      <span
        className="w-8 h-8 rounded-full flex items-center justify-center"
        style={{ backgroundColor: 'var(--hamsco-whatsapp)' }}
      >
        <MessageCircle className="w-4 h-4 text-white" aria-hidden="true" />
      </span>
      <span className="hidden sm:inline pr-1">Cotizar WhatsApp</span>
    </a>
  )
}
