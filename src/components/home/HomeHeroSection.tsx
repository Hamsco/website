'use client'

import Link from 'next/link'
import { ArrowRight, BadgeCheck, MessageCircle, Send } from 'lucide-react'
import React, { useState } from 'react'

import type { MediaItem, PortadaElementBlock } from '@/lib/fallback-data'
import { CoverScrollCue } from '../CoverScrollCue'
import { ScatterHeadline } from './ScatterHeadline'

export interface HomeHeroSectionProps {
  badge?: string | null
  title: string
  subtitle?: string | null
  primaryCta?: { label: string; href: string; isExternal?: boolean; isWhatsApp?: boolean } | null
  secondaryCta?: { label: string; href: string; isExternal?: boolean; isWhatsApp?: boolean } | null
  image: MediaItem
  elementosPortada?: PortadaElementBlock[]
  resolveUrl?: (url: string) => { href: string; isExternal: boolean }
  /** Cuando el header sticky es visible desde arriba (páginas interiores), ocupa calc(100svh - header) */
  fitBelowHeader?: boolean
  /** ID de sección destino del indicador de scroll */
  scrollTargetId?: string
  /** Barra superior contextual opcional (ej. breadcrumbs / subpáginas de servicios) */
  topBar?: React.ReactNode
}

/**
 * Portada Home (100svh exactos):
 * - Titular interactivo con dispersión de letras al pasar el cursor
 * - Fondo multicapa rico (malla cálida ámbar + acento azul acero + arquitectura reticular + foco de cursor)
 * - Sin cards extra debajo de la portada; guía directa hacia Pilares
 */
export function HomeHeroSection({
  badge,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  image,
  elementosPortada = [],
  fitBelowHeader = false,
  scrollTargetId = 'pilares-hamsco',
  topBar,
}: HomeHeroSectionProps) {
  const [spot, setSpot] = useState({ x: 58, y: 42 })

  const destacados = elementosPortada.filter(
    (el): el is Extract<PortadaElementBlock, { blockType: 'destacado' }> =>
      el.blockType === 'destacado',
  )
  const accesos = elementosPortada.filter(
    (el): el is Extract<PortadaElementBlock, { blockType: 'accesoRapido' }> =>
      el.blockType === 'accesoRapido',
  )
  const indicadorScroll = elementosPortada.find(
    (el): el is Extract<PortadaElementBlock, { blockType: 'indicadorScroll' }> =>
      el.blockType === 'indicadorScroll',
  )
  const pieImagen = elementosPortada.find(
    (el): el is Extract<PortadaElementBlock, { blockType: 'pieImagen' }> =>
      el.blockType === 'pieImagen',
  )

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setSpot({ x, y })
  }

  return (
    <section
      id="inicio"
      data-hamsco-cover={fitBelowHeader ? undefined : 'true'}
      data-hamsco-box-section="true"
      onPointerMove={handlePointerMove}
      className={`${
        fitBelowHeader ? 'hamsco-home-section-full' : 'hamsco-home-hero'
      } flex flex-col justify-between border-b border-[var(--hamsco-sand)]`}
      style={{
        backgroundColor: '#FAF4E8',
      }}
    >
      {/* Fondo multicapa rico (malla ámbar, azul acero, arco arquitectónico y halo de cursor) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle 420px at ${spot.x.toFixed(1)}% ${spot.y.toFixed(1)}%, rgba(251, 169, 4, 0.22) 0%, rgba(251, 169, 4, 0) 68%),
            radial-gradient(ellipse 68% 72% at 86% 24%, rgba(252, 212, 120, 0.62) 0%, rgba(250, 244, 232, 0) 66%),
            radial-gradient(ellipse 56% 64% at 10% 88%, rgba(88, 124, 180, 0.22) 0%, rgba(250, 244, 232, 0) 65%),
            linear-gradient(128deg, #FFFDF8 0%, #FAF1DE 42%, #EEF2F8 100%)
          `,
        }}
      />

      {/* Panel diagonal azul marino sutil en borde derecho para contraste y profundidad */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 w-[44vw] max-w-[620px] h-[125%] -skew-x-12 opacity-90 hidden lg:block"
        style={{
          background:
            'linear-gradient(165deg, rgba(22, 32, 68, 0.08) 0%, rgba(0, 90, 141, 0.14) 52%, rgba(251, 169, 4, 0.18) 100%)',
          borderLeft: '1px solid rgba(88, 124, 180, 0.18)',
        }}
      />

      {/* Retícula arquitectónica de almacén (suave, de fondo técnico) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(rgba(62, 58, 54, 0.16) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage:
            'radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)',
        }}
      />

      {/* Banda decorativa superior corporativa ámbar → azul acero */}
      <div
        aria-hidden="true"
        className="relative z-10 h-1.5 w-full shrink-0"
        style={{
          background:
            'linear-gradient(90deg, #FBA904 0%, #FCD478 38%, #587CB4 74%, #162044 100%)',
        }}
      />

      {topBar ? <div className="relative z-20 shrink-0">{topBar}</div> : null}

      {/* Contenido central */}
      <div data-box-stage="true" className="relative z-10 flex-1 flex items-center py-7 sm:py-9 lg:py-8 min-h-0">
        <div className="hamsco-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              {badge ? (
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[var(--hamsco-amber)]/55 text-xs font-bold text-[var(--hamsco-ink-strong)] shadow-xs">
                  <BadgeCheck
                    className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{badge}</span>
                </span>
              ) : null}

              <ScatterHeadline
                text={title}
                className="!text-[clamp(1.75rem,6vw,3.8rem)] !leading-[1.06] !tracking-[-0.03em] text-[var(--hamsco-ink-strong)] max-w-[17ch]"
              />

              {subtitle ? (
                <p className="text-sm sm:text-base lg:text-lg text-[var(--hamsco-ink)]/85 max-w-[50ch] leading-relaxed">
                  {subtitle}
                </p>
              ) : null}

              {primaryCta || secondaryCta ? (
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  {primaryCta ? (
                    primaryCta.isExternal ? (
                      <a
                        href={primaryCta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${
                          primaryCta.isWhatsApp ? 'hamsco-btn-whatsapp' : 'hamsco-btn-primary'
                        } min-h-[48px] !px-6`}
                      >
                        {primaryCta.isWhatsApp ? (
                          <MessageCircle className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Send className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>{primaryCta.label}</span>
                      </a>
                    ) : (
                      <Link href={primaryCta.href} className="hamsco-btn-primary min-h-[48px] !px-6">
                        <span>{primaryCta.label}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    )
                  ) : null}

                  {secondaryCta ? (
                    secondaryCta.isExternal ? (
                      <a
                        href={secondaryCta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${
                          secondaryCta.isWhatsApp ? 'hamsco-btn-whatsapp' : 'hamsco-btn-outline'
                        } min-h-[48px] !px-6`}
                      >
                        {secondaryCta.isWhatsApp ? (
                          <MessageCircle className="w-5 h-5" aria-hidden="true" />
                        ) : null}
                        <span>{secondaryCta.label}</span>
                      </a>
                    ) : (
                      <Link
                        href={secondaryCta.href}
                        className="hamsco-btn-outline min-h-[48px] !px-6"
                      >
                        <span>{secondaryCta.label}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    )
                  ) : null}
                </div>
              ) : null}

              {destacados.length > 0 ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-semibold text-[var(--hamsco-ink-muted)]">
                  {destacados.map((item, itemIdx) => (
                    <React.Fragment key={`${item.texto}-${itemIdx}`}>
                      {itemIdx > 0 ? (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[var(--hamsco-amber)]"
                        />
                      ) : null}
                      <span>{item.texto}</span>
                    </React.Fragment>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Escenario editorial derecho */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto w-full max-w-[440px] lg:max-w-[460px]">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 sm:-inset-3.5 rounded-[26px] rotate-[2deg]"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(251, 169, 4, 0.34) 0%, rgba(88, 124, 180, 0.28) 100%)',
                  }}
                />
                <div
                  className="relative rounded-[20px] sm:rounded-[22px] overflow-hidden bg-white aspect-[4/3] border border-white/80"
                  style={{
                    boxShadow: '0 24px 52px -18px rgba(22, 32, 68, 0.24)',
                  }}
                >
                  <img
                    src={image.url}
                    alt={image.alt}
                    width={960}
                    height={720}
                    className="w-full h-full object-cover"
                  />
                </div>
                {pieImagen ? (
                  <div className="relative flex items-center justify-between gap-3 px-1.5 pt-3 text-xs font-semibold text-[var(--hamsco-ink-muted)]">
                    <span>{pieImagen.textoIzquierda}</span>
                    {pieImagen.textoDerecha ? (
                      <span className="text-[var(--hamsco-amber-deep)]">
                        {pieImagen.textoDerecha}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pie de portada con indicador hacia Pilares */}
      <div className="relative z-10 hamsco-container pb-4 sm:pb-6 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--hamsco-sand)]/80">
          {accesos.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-[var(--hamsco-ink-muted)]">
              {accesos.map((acceso, accIdx) => {
                const isExt = /^https?:\/\//i.test(acceso.url)
                return isExt ? (
                  <a
                    key={`${acceso.etiqueta}-${accIdx}`}
                    href={acceso.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--hamsco-amber-deep)] transition-colors"
                  >
                    {acceso.etiqueta}
                  </a>
                ) : (
                  <Link
                    key={`${acceso.etiqueta}-${accIdx}`}
                    href={acceso.url}
                    className="hover:text-[var(--hamsco-amber-deep)] transition-colors"
                  >
                    {acceso.etiqueta}
                  </Link>
                )
              })}
            </div>
          ) : (
            <div />
          )}
          <CoverScrollCue
            label={indicadorScroll?.texto || 'Explorar'}
            targetId={scrollTargetId}
          />
        </div>
      </div>
    </section>
  )
}
