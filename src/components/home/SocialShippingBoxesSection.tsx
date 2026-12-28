'use client'

import { ConsentGate } from 'c15t/next'
import { ArrowUpRight, PackageOpen, Share2 } from 'lucide-react'
import React, { useMemo, useState } from 'react'

import type { SiteSettingsData } from '@/lib/fallback-data'
import { isConfiguredAddress, isConfiguredSocialUrl } from '@/lib/whatsapp'
import { SocialBrandIcon } from './SocialBrandIcon'

interface SocialShippingBoxesSectionProps {
  settings: SiteSettingsData
}

interface SocialCrateItem {
  id: string
  code: string
  platform: string
  platformSlug: string
  handle: string
  url: string | null
  embedUrl: string | null
  contentKind: 'video' | 'post' | 'map' | 'profile'
  consentCategory: 'functionality' | 'measurement' | 'marketing'
  contentLabel: string
  accentBg: string
  accentText: string
}

function extractHandle(url: string, platformSlug: string, fallback: string): string {
  if (platformSlug === 'google-business') return 'Perfil oficial en Google'
  if (platformSlug === 'google-maps' || platformSlug === 'mapa') return 'Ubicación y cómo llegar'

  try {
    const parsed = new URL(url)
    const segments = parsed.pathname.split('/').filter(Boolean)
    if (segments.length === 0) return fallback
    const first = segments[0]
    if (first.startsWith('@')) return first
    if (first === 'channel' || first === 'watch' || first === 'shorts') return fallback
    return `@${first}`
  } catch {
    return fallback
  }
}

function resolveEmbed(
  platformSlug: string,
  rawUrl: string,
  warehouseAddress?: string,
): {
  embedUrl: string | null
  kind: 'video' | 'post' | 'map' | 'profile'
  consentCategory: 'functionality' | 'measurement' | 'marketing'
  label: string
} {
  const url = rawUrl.trim()
  if (!url) {
    return {
      embedUrl: null,
      kind: 'post',
      consentCategory: 'marketing',
      label: 'Publicación',
    }
  }

  try {
    const parsed = new URL(url)
    const host = parsed.hostname.toLowerCase()
    const pathname = parsed.pathname

    if (platformSlug === 'youtube' || host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId: string | null = null
      if (host.includes('youtu.be')) {
        videoId = pathname.split('/').filter(Boolean)[0] ?? null
      } else if (pathname.startsWith('/shorts/')) {
        videoId = pathname.split('/').filter(Boolean)[1] ?? null
      } else if (pathname.startsWith('/embed/')) {
        videoId = pathname.split('/').filter(Boolean)[1] ?? null
      } else {
        videoId = parsed.searchParams.get('v')
      }

      if (videoId) {
        return {
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
          kind: 'video',
          consentCategory: 'measurement',
          label: 'Video',
        }
      }

      const handle = extractHandle(url, platformSlug, 'Hamsco Mexico').replace(/^@/, '')
      return {
        embedUrl: `https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(handle)}`,
        kind: 'video',
        consentCategory: 'measurement',
        label: 'Canal',
      }
    }

    if (platformSlug === 'tiktok' || host.includes('tiktok.com')) {
      const videoMatch = pathname.match(/\/video\/(\d+)/)
      if (videoMatch?.[1]) {
        return {
          embedUrl: `https://www.tiktok.com/embed/v2/${videoMatch[1]}`,
          kind: 'video',
          consentCategory: 'marketing',
          label: 'Video',
        }
      }
      const userMatch = pathname.match(/\/(@[^/]+)/)
      if (userMatch?.[1]) {
        return {
          embedUrl: `https://www.tiktok.com/embed/${userMatch[1]}`,
          kind: 'video',
          consentCategory: 'marketing',
          label: 'Feed',
        }
      }
    }

    if (platformSlug === 'instagram' || host.includes('instagram.com')) {
      const postMatch = pathname.match(/\/(p|reel|tv)\/([^/]+)/)
      if (postMatch?.[1] && postMatch?.[2]) {
        return {
          embedUrl: `https://www.instagram.com/${postMatch[1]}/${postMatch[2]}/embed`,
          kind: 'post',
          consentCategory: 'marketing',
          label: postMatch[1] === 'reel' ? 'Reel' : 'Post',
        }
      }
      const user = pathname.split('/').filter(Boolean)[0]
      if (user) {
        return {
          embedUrl: `https://www.instagram.com/${encodeURIComponent(user)}/embed`,
          kind: 'post',
          consentCategory: 'marketing',
          label: 'Perfil',
        }
      }
    }

    if (platformSlug === 'facebook' || host.includes('facebook.com') || host.includes('fb.watch')) {
      const isPostOrVideo = /\/(posts|videos|reel|watch|permalink)\b/i.test(pathname)
      if (isPostOrVideo) {
        return {
          embedUrl: `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(url)}&show_text=true&width=500`,
          kind: 'post',
          consentCategory: 'marketing',
          label: 'Publicación',
        }
      }
      return {
        embedUrl: `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(url)}&tabs=timeline&width=500&height=420&small_header=true&adapt_container_width=true&hide_cover=false`,
        kind: 'post',
        consentCategory: 'marketing',
        label: 'Página',
      }
    }

    if (platformSlug === 'google-business' || host.includes('share.google')) {
      return {
        embedUrl: null,
        kind: 'profile',
        consentCategory: 'functionality',
        label: 'Perfil Google',
      }
    }

    if (
      platformSlug === 'google-maps' ||
      platformSlug === 'mapa' ||
      host.includes('google.com/maps') ||
      host.includes('maps.google') ||
      host.includes('maps.app.goo.gl')
    ) {
      const mapQuery = isConfiguredAddress(warehouseAddress)
        ? warehouseAddress!
        : 'Hamsco Store Mexico'
      return {
        embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`,
        kind: 'map',
        consentCategory: 'functionality',
        label: 'Mapa',
      }
    }
  } catch {
    return {
      embedUrl: null,
      kind: 'profile',
      consentCategory: 'marketing',
      label: 'Enlace',
    }
  }

  return {
    embedUrl: null,
    kind: 'profile',
    consentCategory: 'marketing',
    label: 'Enlace',
  }
}

function getPlatformAccent(slug: string): { bg: string; text: string } {
  switch (slug) {
    case 'youtube':
      return { bg: '#C62828', text: '#FFFFFF' }
    case 'instagram':
      return { bg: '#A62B66', text: '#FFFFFF' }
    case 'tiktok':
      return { bg: '#1F1D1B', text: '#FFFFFF' }
    case 'facebook':
      return { bg: '#1877F2', text: '#FFFFFF' }
    case 'google-business':
      return { bg: '#1A73E8', text: '#FFFFFF' }
    case 'google-maps':
    case 'mapa':
      return { bg: '#162044', text: '#FCD478' }
    case 'whatsapp':
      return { bg: '#157A3D', text: '#FFFFFF' }
    case 'linkedin':
      return { bg: '#0A66C2', text: '#FFFFFF' }
    case 'x':
      return { bg: '#18181B', text: '#FFFFFF' }
    default:
      return { bg: '#3E5F94', text: '#FFFFFF' }
  }
}

/**
 * Sección Social ("Síguenos en redes sociales"):
 * - Lee redes sociales y ubicaciones configurables desde Payload (configuracion-sitio.redesSociales).
 * - Protege todos los iframes de terceros mediante c15t <ConsentGate>.
 * - 100% responsive en móvil y escritorio sin recorte vertical.
 */
export function SocialShippingBoxesSection({ settings }: SocialShippingBoxesSectionProps) {
  const crates = useMemo<SocialCrateItem[]>(() => {
    const validPayloadSocials = settings.socialLinks.filter((s) => isConfiguredSocialUrl(s.url))

    const list: SocialCrateItem[] = validPayloadSocials.map((s, idx) => {
      const embed = resolveEmbed(s.platformSlug, s.url, settings.warehouseAddress)
      const accent = getPlatformAccent(s.platformSlug)
      return {
        id: `social-${s.platformSlug}-${idx}`,
        code: `CAJA-${String(idx + 1).padStart(2, '0')}`,
        platform: s.platform,
        platformSlug: s.platformSlug,
        handle: extractHandle(s.url, s.platformSlug, s.platform),
        url: s.url,
        embedUrl: embed.embedUrl,
        contentKind: embed.kind,
        consentCategory: embed.consentCategory,
        contentLabel: embed.label,
        accentBg: accent.bg,
        accentText: accent.text,
      }
    })

    if (list.length === 0) {
      const mapQuery = isConfiguredAddress(settings.warehouseAddress)
        ? settings.warehouseAddress
        : 'Hamsco Store Mexico'
      const mapAccent = getPlatformAccent('google-maps')
      list.push({
        id: 'social-mapa-ubicacion',
        code: 'CAJA-01',
        platform: 'Maps',
        platformSlug: 'google-maps',
        handle: isConfiguredAddress(settings.warehouseAddress)
          ? settings.warehouseAddress
          : 'Cobertura México',
        url: `https://maps.google.com/?q=${encodeURIComponent(mapQuery)}`,
        embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=5&ie=UTF8&iwloc=&output=embed`,
        contentKind: 'map',
        consentCategory: 'functionality',
        contentLabel: 'Mapa',
        accentBg: mapAccent.bg,
        accentText: mapAccent.text,
      })
    }

    return list
  }, [settings.socialLinks, settings.warehouseAddress])

  const [selectedId, setSelectedId] = useState<string>(() => crates[0]?.id ?? '')
  const activeCrate = crates.find((c) => c.id === selectedId) ?? crates[0]

  return (
    <section
      id="redes-sociales"
      data-hamsco-box-section="true"
      aria-label="Síguenos en redes sociales"
      className="hamsco-home-section-full flex flex-col justify-between bg-[#F7F1E7] border-b border-[var(--hamsco-sand)]"
    >
      <div className="hamsco-container flex-1 flex flex-col justify-between py-8 sm:py-9 lg:py-6 min-h-0 gap-4">
        <div className="max-w-2xl space-y-1.5 shrink-0">
          <span className="hamsco-badge">
            <Share2 className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)]" aria-hidden="true" />
            <span>Comunidad Hamsco</span>
          </span>
          <h2 className="!text-[clamp(1.3rem,2.1vw,1.85rem)] !leading-tight">
            Síguenos en redes sociales
          </h2>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch min-h-0">
          {/* Cajas de envío con icono oficial de cada red social */}
          <div
            role="tablist"
            aria-label="Cajas de envío de redes sociales"
            className="lg:col-span-5 flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-2 lg:pb-0 lg:grid lg:grid-cols-2 lg:gap-3 lg:content-center lg:overflow-y-auto lg:pr-0.5 shrink-0 -mx-4 px-4 lg:mx-0 lg:px-0"
          >
            {crates.map((crate) => {
              const isSelected = crate.id === activeCrate?.id

              return (
                <button
                  key={crate.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(crate.id)}
                  className={`group relative text-left rounded-xl transition-transform duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--hamsco-blue-slate-text)] snap-start shrink-0 w-[166px] sm:w-[190px] lg:w-auto ${
                    isSelected ? '-translate-y-0.5' : 'hover:-translate-y-0.5'
                  }`}
                >
                  {/* Solapas superiores */}
                  <div className="grid grid-cols-2 gap-1 px-1.5" aria-hidden="true">
                    <div
                      className={`h-2 rounded-t-sm border border-b-0 border-[#8C5D2D] bg-[#CE9F68] transition-transform duration-300 origin-bottom-left ${
                        isSelected ? '-rotate-6 -translate-y-0.5' : ''
                      }`}
                    />
                    <div
                      className={`h-2 rounded-t-sm border border-b-0 border-[#8C5D2D] bg-[#C5935B] transition-transform duration-300 origin-bottom-right ${
                        isSelected ? 'rotate-6 -translate-y-0.5' : ''
                      }`}
                    />
                  </div>

                  {/* Cuerpo de cartón corrugado */}
                  <div
                    className={`hamsco-cardboard relative rounded-b-xl rounded-t-[4px] border-2 p-2.5 sm:p-3 flex flex-col justify-between min-h-[104px] sm:min-h-[118px] overflow-hidden ${
                      isSelected
                        ? 'border-[#2E2B28] shadow-[0_12px_20px_-12px_rgba(46,43,40,0.42)]'
                        : 'border-[#9B6D3C] shadow-[0_6px_14px_-10px_rgba(46,43,40,0.3)]'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="hamsco-packing-tape absolute top-0 left-1/2 -translate-x-1/2 w-8 h-3.5 opacity-90"
                    />

                    {/* Etiqueta blanca con icono grande oficial de la red */}
                    <div className="relative z-10 bg-[#FFFDF9] border border-[#8C5D2D]/60 rounded-lg p-2 flex items-center gap-2">
                      <span
                        style={{ backgroundColor: crate.accentBg, color: crate.accentText }}
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 shadow-xs"
                      >
                        <SocialBrandIcon platformSlug={crate.platformSlug} className="w-4 h-4 sm:w-5 sm:h-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block font-display text-xs text-[var(--hamsco-ink-strong)] leading-tight truncate">
                          {crate.platform}
                        </span>
                        <span className="block text-[11px] font-medium text-[var(--hamsco-ink-muted)] truncate mt-0.5">
                          {crate.handle}
                        </span>
                      </div>
                    </div>

                    {/* Marcas de envío inferiores */}
                    <div className="relative z-10 flex items-center justify-between pt-2 text-[10px] font-bold text-[#5A3614]">
                      <span className="font-mono tabular-nums">{crate.code}</span>
                      <span>{crate.contentLabel} · ↑↑</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Visor de contenido insertado protegido con c15t ConsentGate */}
          <div className="lg:col-span-7 flex flex-col min-h-0">
            <div className="hamsco-cardboard rounded-2xl border-2 border-[#8C5D2D] p-3 sm:p-4 flex flex-col flex-1 min-h-0 shadow-[0_16px_32px_-16px_rgba(46,43,40,0.34)]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#8C5D2D]/40 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    style={{
                      backgroundColor: activeCrate?.accentBg || '#162044',
                      color: activeCrate?.accentText || '#FFFFFF',
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-display shrink-0"
                  >
                    <SocialBrandIcon
                      platformSlug={activeCrate?.platformSlug || 'google-maps'}
                      className="w-4 h-4"
                    />
                    <span>{activeCrate?.platform}</span>
                  </span>
                  <span className="text-xs font-semibold text-[#3E2712] truncate">
                    {activeCrate?.handle}
                  </span>
                </div>

                {activeCrate?.url ? (
                  <a
                    href={activeCrate.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg bg-white border border-[#8C5D2D] text-xs font-bold text-[var(--hamsco-ink-strong)] hover:bg-[var(--hamsco-amber-soft)] transition-colors shrink-0"
                  >
                    <span>Abrir {activeCrate.platform}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-[260px] rounded-xl overflow-hidden bg-white border border-[#8C5D2D]/60">
                {activeCrate?.embedUrl ? (
                  <ConsentGate
                    category={activeCrate.consentCategory}
                    className="w-full h-full min-h-[300px] sm:min-h-[360px] lg:min-h-full flex flex-col"
                    placeholder={
                      <ConsentGate.Root className="w-full h-full min-h-[300px] sm:min-h-[360px] lg:min-h-full flex flex-col items-center justify-center text-center p-6 bg-[#FFFDF9] gap-3">
                        <div
                          style={{
                            backgroundColor: activeCrate.accentBg,
                            color: activeCrate.accentText,
                          }}
                          className="w-12 h-12 rounded-xl flex items-center justify-center shadow-xs"
                        >
                          <SocialBrandIcon
                            platformSlug={activeCrate.platformSlug}
                            className="w-6 h-6"
                          />
                        </div>
                        <ConsentGate.Title
                          category={activeCrate.consentCategory}
                          className="font-display text-sm sm:text-base text-[var(--hamsco-ink-strong)] max-w-sm"
                        />
                        <p className="text-xs text-[var(--hamsco-ink-muted)] max-w-sm leading-relaxed">
                          Para cargar la vista previa insertada de {activeCrate.platform} aquí,
                          habilita su categoría en preferencias o ábrela directamente.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                          <ConsentGate.Button
                            category={activeCrate.consentCategory}
                            className="hamsco-btn-primary !py-2 !px-3.5 text-xs min-h-[40px]"
                          >
                            Activar vista previa
                          </ConsentGate.Button>
                          {activeCrate.url ? (
                            <a
                              href={activeCrate.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hamsco-btn-outline !py-2 !px-3.5 text-xs min-h-[40px]"
                            >
                              <span>Abrir {activeCrate.platform}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          ) : null}
                        </div>
                      </ConsentGate.Root>
                    }
                  >
                    <iframe
                      key={activeCrate.id}
                      src={activeCrate.embedUrl}
                      title={`${activeCrate.platform} — ${activeCrate.contentLabel}`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="w-full h-full min-h-[300px] sm:min-h-[360px] lg:min-h-full border-0 flex-1"
                    />
                  </ConsentGate>
                ) : activeCrate?.url ? (
                  <div className="w-full h-full min-h-[300px] sm:min-h-[360px] lg:min-h-full flex flex-col items-center justify-center text-center p-6 bg-[#FFFDF9] gap-3.5">
                    <div
                      style={{
                        backgroundColor: activeCrate.accentBg,
                        color: activeCrate.accentText,
                      }}
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm"
                    >
                      <SocialBrandIcon
                        platformSlug={activeCrate.platformSlug}
                        className="w-7 h-7"
                      />
                    </div>
                    <div className="space-y-1.5 max-w-md">
                      <h3 className="!text-lg text-[var(--hamsco-ink-strong)]">
                        {activeCrate.platform}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--hamsco-ink-muted)] leading-relaxed">
                        {activeCrate.platformSlug === 'google-business'
                          ? 'Consulta reseñas, fotos reales, horarios vigentes y perfil oficial de Hamsco Store México directamente en Google.'
                          : `Visita el perfil oficial de Hamsco Store México en ${activeCrate.platform} para ver novedades, lotes y actualizaciones.`}
                      </p>
                    </div>
                    <a
                      href={activeCrate.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hamsco-btn-primary !py-2.5 !px-5 text-xs sm:text-sm min-h-[44px]"
                    >
                      <span>Abrir {activeCrate.platform}</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                ) : (
                  <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center text-center p-6 bg-[#FFFDF9] gap-3">
                    <div
                      style={{
                        backgroundColor: activeCrate?.accentBg || '#162044',
                        color: activeCrate?.accentText || '#FFFFFF',
                      }}
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-xs"
                    >
                      {activeCrate ? (
                        <SocialBrandIcon
                          platformSlug={activeCrate.platformSlug}
                          className="w-6 h-6"
                        />
                      ) : (
                        <PackageOpen className="w-6 h-6" aria-hidden="true" />
                      )}
                    </div>
                    <div className="space-y-1 max-w-sm">
                      <h3 className="!text-base text-[var(--hamsco-ink-strong)]">
                        {activeCrate?.platform}
                      </h3>
                      <p className="text-xs text-[var(--hamsco-ink-muted)] leading-relaxed">
                        Configura la URL en Payload CMS (Configuración del Sitio → Redes sociales)
                        para mostrar su enlace aquí.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
