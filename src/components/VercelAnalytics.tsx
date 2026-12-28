'use client'

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'
import React from 'react'

function sanitizeAnalyticsEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const parsed = new URL(event.url)
    if (parsed.pathname.startsWith('/admin') || parsed.pathname.startsWith('/api')) {
      return null
    }
  } catch {
    // Mantener evento si la URL es relativa
  }
  return event
}

export function VercelAnalytics() {
  return <Analytics beforeSend={sanitizeAnalyticsEvent} />
}
