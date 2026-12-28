import React from 'react'

import { BrandLogo } from './BrandLogo'

export type HamscoLoaderVariant = 'fullscreen' | 'route' | 'inline'

interface HamscoLoaderProps {
  variant?: HamscoLoaderVariant
  label?: string
  sublabel?: string
  logoHeight?: number
  className?: string
  negative?: boolean
}

/**
 * Loader oficial HAMSCO® basado en el imagotipo SVG animado.
 * - `fullscreen`: cobertura completa para carga inicial o transición de pantalla
 * - `route`: pensado para `loading.tsx` en Next.js App Router (respeta header/footer)
 * - `inline`: compacto para bloques asíncronos (ej. visor 3D, catálogo o formularios)
 */
export function HamscoLoader({
  variant = 'route',
  label = 'Cargando HAMSCO…',
  sublabel,
  logoHeight,
  className = '',
  negative = false,
}: HamscoLoaderProps) {
  const resolvedHeight =
    logoHeight ?? (variant === 'inline' ? 46 : variant === 'fullscreen' ? 76 : 66)

  const containerClasses =
    variant === 'fullscreen'
      ? 'min-h-screen w-full flex items-center justify-center p-6'
      : variant === 'route'
        ? 'min-h-[62vh] w-full flex items-center justify-center px-6 py-16'
        : 'w-full flex items-center justify-center p-5'

  const surfaceClasses =
    variant === 'inline'
      ? ''
      : negative
        ? 'hamsco-navy-surface'
        : 'bg-[var(--hamsco-canvas)]'

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`${containerClasses} ${surfaceClasses} ${className}`}
    >
      <div
        className={`flex flex-col items-center text-center ${
          variant === 'inline' ? 'gap-3' : 'gap-4'
        }`}
      >
        <div
          className={`relative flex items-center justify-center ${
            variant === 'inline' ? 'px-2 py-1' : 'px-4 py-2'
          }`}
        >
          {variant !== 'inline' && !negative ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-full opacity-55 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(252,212,120,0.48) 0%, rgba(250,248,245,0) 70%)',
              }}
            />
          ) : null}

          <BrandLogo
            variant={negative ? 'negative' : 'original'}
            height={resolvedHeight}
            animated
            decorative
            className="relative z-10"
          />
        </div>

        {/* Carril de progreso cálido alineado a tokens de marca */}
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-full ${
            variant === 'inline' ? 'w-32 h-1' : 'w-48 sm:w-56 h-1.5'
          } ${negative ? 'bg-white/20' : 'bg-[var(--hamsco-sand)]/55'}`}
        >
          <span
            className="hamsco-loader-bar-fill hamsco-loader-reduced-pulse block h-full w-1/2 rounded-full"
            style={{
              background: negative
                ? 'linear-gradient(90deg, #FCD478 0%, #FBA904 100%)'
                : 'linear-gradient(90deg, #FBA904 0%, #587CB4 100%)',
            }}
          />
        </div>

        <div className="space-y-0.5">
          <p
            className={`font-semibold tracking-tight ${
              variant === 'inline' ? 'text-xs' : 'text-sm'
            } ${negative ? 'text-white' : 'text-[var(--hamsco-ink-strong)]'}`}
          >
            {label}
          </p>
          {sublabel ? (
            <p
              className={`text-xs ${
                negative ? 'text-white/75' : 'text-[var(--hamsco-ink-muted)]'
              }`}
            >
              {sublabel}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
