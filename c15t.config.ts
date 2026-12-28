import { defineConsentConfig, local, manifest } from 'c15t/next'

import { consentI18n } from './src/lib/consent-i18n'
import { hamscoConsentActionTheme } from './src/lib/consent-theme'

const backendURL =
  process.env.NEXT_PUBLIC_C15T_BACKEND_URL || process.env.NEXT_PUBLIC_INTH_PROJECT_URL

const localPolicyRules = [
  {
    id: 'hamsco_default_opt_in',
    match: { isDefault: true },
    model: 'opt-in' as const,
    prompt: 'choice' as const,
    categories: ['functionality', 'measurement', 'marketing'],
    scopeMode: 'permissive' as const,
    actions: ['accept', 'reject', 'customize'] as ('accept' | 'reject' | 'customize')[],
    rights: ['disclosure', 'preferences'] as ('disclosure' | 'preferences')[],
    validity: { choiceDays: 365 },
    i18n: { language: 'es' },
  },
  {
    id: 'hamsco_fallback_opt_in',
    match: { fallback: true },
    model: 'opt-in' as const,
    prompt: 'choice' as const,
    categories: ['functionality', 'measurement', 'marketing'],
    scopeMode: 'permissive' as const,
    actions: ['accept', 'reject', 'customize'] as ('accept' | 'reject' | 'customize')[],
    rights: ['disclosure', 'preferences'] as ('disclosure' | 'preferences')[],
    validity: { choiceDays: 365 },
    i18n: { language: 'es' },
  },
]

export default defineConsentConfig({
  ...(backendURL ? { backendURL } : {}),
  mode: backendURL
    ? manifest()
    : local({
        acknowledgeNoRecords: true,
        policyRules: localPolicyRules,
      }),
  clearOnRevocation: {
    measurement: {
      cookies: ['_ga', '_ga_*', '_gid', '_gat', '_gat_*'],
    },
    marketing: {
      cookies: ['_gcl_au', '_gcl_aw', '_gcl_dc', '_fbp', '_ttp'],
    },
  },
  options: {
    i18n: consentI18n,
    theme: hamscoConsentActionTheme,
    legalLinks: {
      privacyPolicy: {
        href: '/legal/privacidad',
        label: 'Política de Privacidad',
      },
      termsOfService: {
        href: '/legal/terminos-y-condiciones',
        label: 'Términos y Condiciones',
      },
    },
  },
})
