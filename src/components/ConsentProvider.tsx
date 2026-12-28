'use client'

import { gtag } from '@c15t/integrations/google-tag'
import { googleTagManager } from '@c15t/integrations/google-tag-manager'
import type { Script } from 'c15t'
import { ConsentBanner, ConsentDialog, ConsentRoot, type ConsentRootProps } from 'c15t/next'
import React, { useMemo } from 'react'

interface ConsentProviderProps {
  state: ConsentRootProps['state']
  gtagId?: string | null
  children: React.ReactNode
}

function buildGoogleScripts(rawId?: string | null): Script[] {
  const cleanId = rawId?.trim()
  if (!cleanId) return []

  if (/^GTM-/i.test(cleanId)) {
    return [
      googleTagManager({
        id: cleanId.toUpperCase(),
        loadMode: 'after-consent',
      }),
    ]
  }

  if (/^(G|AW|DC|GT)-/i.test(cleanId)) {
    const normalized = cleanId.toUpperCase()
    const category = normalized.startsWith('AW-') ? 'marketing' : 'measurement'
    return [
      gtag({
        id: normalized,
        category,
        loadMode: 'after-consent',
      }),
    ]
  }

  return []
}

export function ConsentProvider({ state, gtagId, children }: ConsentProviderProps) {
  const scripts = useMemo(() => buildGoogleScripts(gtagId), [gtagId])

  return (
    <ConsentRoot state={state} scripts={scripts}>
      {children}
      <ConsentBanner
        variant="floating"
        position="bottom-left"
        legalLinks={['privacyPolicy']}
      />
      <ConsentDialog />
    </ConsentRoot>
  )
}
