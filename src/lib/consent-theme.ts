import { defineTheme } from 'c15t/next'

export const hamscoConsentTheme = defineTheme({
  colors: {
    primary: '#B45404',
    primaryHover: '#8A3E00',
    surface: '#FFFFFF',
    surfaceHover: '#FFFDF9',
    border: '#D9C2BC',
    borderHover: '#8E827A',
    text: '#2E2B28',
    textMuted: '#5F5A54',
    textOnPrimary: '#FFFFFF',
    switchTrack: '#D9C2BC',
    switchTrackActive: '#3E5F94',
    switchThumb: '#FFFFFF',
  },
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
  },
  typography: {
    fontFamily: 'var(--font-body), system-ui, sans-serif',
  },
})

export const hamscoConsentActionTheme = defineTheme({
  consentActions: {
    primary: { variant: 'primary', mode: 'filled' },
    accept: { variant: 'primary', mode: 'filled' },
    reject: { variant: 'neutral', mode: 'stroke' },
    customize: { variant: 'neutral', mode: 'stroke' },
    dismiss: { variant: 'primary', mode: 'filled' },
  },
})
