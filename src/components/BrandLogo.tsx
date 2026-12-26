import React from 'react'

interface BrandLogoProps {
  variant?: 'original' | 'amber-soft' | 'negative'
  customSrc?: string | null
  height?: number
  className?: string
}

/**
 * Imagotipo oficial HAMSCO®
 * Respeta retícula 22:6.5 y zona segura "M" de DESIGN.md.
 */
export function BrandLogo({
  variant = 'original',
  customSrc,
  height = 52,
  className = '',
}: BrandLogoProps) {
  const src =
    customSrc ||
    (variant === 'negative'
      ? '/brand/hamsco-logo-negative.svg'
      : '/brand/hamsco-logo.svg')

  const width = Math.round((height * 22) / 6.5)

  return (
    <span
      className={`inline-flex items-center shrink-0 select-none ${
        variant === 'amber-soft' ? 'bg-[var(--hamsco-amber-soft)] rounded-lg' : ''
      } ${className}`}
      style={{
        /* Zona segura "M": margen libre mínimo alrededor del imagotipo */
        padding: '0.5rem 0.625rem',
      }}
    >
      <img
        src={src}
        alt="HAMSCO® — Hamsco Store México"
        width={width}
        height={height}
        style={{
          aspectRatio: '22 / 6.5',
          height: `${height}px`,
          width: 'auto',
          display: 'block',
        }}
      />
    </span>
  )
}
