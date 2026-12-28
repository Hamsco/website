import React, { useId } from 'react'

interface BrandLogoProps {
  variant?: 'original' | 'amber-soft' | 'negative'
  customSrc?: string | null
  height?: number
  className?: string
  compact?: boolean
  decorative?: boolean
  animated?: boolean
  /**
   * Progreso de entrada ligada al scroll (0..1).
   * Cuando se define, el hámster en su carrito avanza rodando de derecha a izquierda
   * descubriendo el wordmark HAMSCO hasta detenerse suavemente en su posición final.
   */
  scrollProgress?: number
  reducedMotion?: boolean
}

/**
 * Imagotipo oficial HAMSCO® vectorizado (fiel al isotipo del hámster en carrito)
 * - Proporción fiel 300:103 sin deformación
 * - Wordmark geométrico en trazos vectoriales (cero FOUT al cargar)
 * - Soporta modo `animated` (loaders) y `scrollProgress` (entrada caminando con scroll)
 */
export function BrandLogo({
  variant = 'original',
  customSrc,
  height = 48,
  className = '',
  decorative = false,
  animated = false,
  scrollProgress,
  reducedMotion = false,
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '')
  const isNegative = variant === 'negative'
  const isScrollDriven = typeof scrollProgress === 'number'
  const useExtendedViewBox = animated || isScrollDriven
  const viewBox = useExtendedViewBox ? '0 0 300 108' : '0 0 300 103'
  const aspectH = useExtendedViewBox ? 108 : 103
  const width = Math.round((height * 300) / aspectH)
  const padY = Math.round(height * 0.14)
  const padX = Math.round(height * 0.18)

  const bagGradId = `hamsco-bag-grad-${uid}`
  const bagHandleId = `hamsco-bag-handle-${uid}`
  const bodyClipId = `hamsco-body-clip-${uid}`
  const wordmarkClipId = `hamsco-wordmark-clip-${uid}`

  const p = isScrollDriven ? Math.max(0, Math.min(1, scrollProgress)) : 1
  const motionActive = isScrollDriven && !reducedMotion
  const eased = motionActive ? 1 - Math.pow(1 - p, 1.35) : 1
  const cartX = motionActive ? (1 - eased) * 240 : 0
  const walkCycle = p * Math.PI * 14
  const strideAmp = motionActive ? Math.min(1, p / 0.05) * Math.pow(1 - p, 0.55) : 0
  const chassisY = -Math.abs(Math.sin(walkCycle)) * 5.2 * strideAmp
  const brakeLean =
    motionActive && p > 0.84 ? -Math.sin(((p - 0.84) / 0.16) * Math.PI) * 4.0 : 0
  const chassisTilt = Math.sin(walkCycle) * 3.6 * strideAmp + brakeLean
  const hamsterY = -Math.abs(Math.sin(walkCycle - 0.5)) * 3.2 * strideAmp
  const hamsterTilt = Math.cos(walkCycle - 0.35) * 4.4 * strideAmp
  const bagTilt = Math.sin(walkCycle - 1.0) * 6.0 * strideAmp
  const wheelDeg = -eased * 1440
  const wordmarkClipX = motionActive ? Math.max(84, 62 + cartX) : 84
  const wheelHighlightOpacity = motionActive ? Math.min(0.95, strideAmp * 1.6) : 0
  const trackOpacity = motionActive ? Math.min(0.9, strideAmp * 1.3) : 0
  const streakOpacity = motionActive ? Math.min(0.92, strideAmp * 1.45) : 0
  const trackEndX = Math.max(76, Math.min(310, 70 + cartX))

  return (
    <span
      className={`inline-flex items-center shrink-0 select-none overflow-visible ${
        variant === 'amber-soft' ? 'bg-[var(--hamsco-amber-soft)] rounded-xl' : ''
      } ${className}`}
      style={
        {
          padding: animated ? undefined : `${padY}px ${padX}px`,
          '--hamsco-logo-h': `${height}px`,
        } as React.CSSProperties
      }
    >
      {customSrc && !animated && !isScrollDriven ? (
        <img
          src={customSrc}
          alt={decorative ? '' : 'HAMSCO® — Hamsco Store México'}
          aria-hidden={decorative || undefined}
          width={width}
          height={height}
          className="block h-[var(--hamsco-logo-h)] w-auto object-contain overflow-visible"
          style={{
            aspectRatio: `300 / ${aspectH}`,
            maxHeight: '100%',
          }}
        />
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={viewBox}
          fill="none"
          width={width}
          height={height}
          role={decorative ? undefined : 'img'}
          aria-label={decorative ? undefined : 'HAMSCO® — Hamsco Store México'}
          aria-hidden={decorative || undefined}
          className={`block h-[var(--hamsco-logo-h)] w-auto overflow-visible ${animated ? 'hamsco-logo-animated' : ''}`}
          style={{
            aspectRatio: `300 / ${aspectH}`,
            maxHeight: '100%',
          }}
        >
          <defs>
            {!isNegative ? (
              <>
                <linearGradient
                  id={bagGradId}
                  x1="33"
                  y1="28"
                  x2="47"
                  y2="49"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#2EA7E0" />
                  <stop offset="55%" stopColor="#2677C2" />
                  <stop offset="100%" stopColor="#224A9A" />
                </linearGradient>
                <linearGradient
                  id={bagHandleId}
                  x1="39"
                  y1="26"
                  x2="47"
                  y2="33"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#58BAE9" />
                  <stop offset="100%" stopColor="#346AB6" />
                </linearGradient>
              </>
            ) : null}
            <clipPath id={bodyClipId}>
              <path d="M27.6 18.4 C25.2 13.8 27.6 7.8 33.0 7.6 C36.6 7.5 39.2 9.8 39.8 12.2 C43.4 10.6 48.8 11.0 52.4 13.4 C54.6 10.6 59.0 10.0 62.0 12.6 C64.6 14.9 64.4 19.2 61.8 21.8 C63.6 25.0 63.4 28.4 62.6 31.2 C64.4 35.6 64.6 42.2 63.2 48.2 C61.8 54.0 59.5 58.2 57.6 60.4 L20.0 58.0 C17.4 50.8 17.0 42.0 19.6 34.2 C21.2 29.4 24.4 26.2 26.2 23.6 C26.0 21.4 26.6 19.8 27.6 18.4 Z" />
            </clipPath>
            {motionActive ? (
              <clipPath id={wordmarkClipId}>
                <rect
                  x={wordmarkClipX.toFixed(2)}
                  y="24"
                  width={Math.max(0, 304 - wordmarkClipX).toFixed(2)}
                  height="54"
                />
              </clipPath>
            ) : null}
          </defs>

          {animated ? (
            <>
              <line
                x1="6"
                y1="101.5"
                x2="76"
                y2="101.5"
                stroke={isNegative ? 'rgba(255,255,255,0.45)' : '#D9C2BC'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="10 6 4 4"
                className="hamsco-anim-track"
              />
              <g strokeWidth="1.8" strokeLinecap="round">
                <line
                  x1="74"
                  y1="49"
                  x2="83"
                  y2="49"
                  stroke={isNegative ? '#FCD478' : '#FBA904'}
                  className="hamsco-anim-streak-1"
                />
                <line
                  x1="71"
                  y1="57"
                  x2="79"
                  y2="57"
                  stroke={isNegative ? 'rgba(255,255,255,0.75)' : '#587CB4'}
                  className="hamsco-anim-streak-2"
                />
              </g>
            </>
          ) : null}

          {motionActive && trackOpacity > 0.01 ? (
            <line
              x1="10"
              y1="101.5"
              x2={trackEndX.toFixed(1)}
              y2="101.5"
              stroke={isNegative ? 'rgba(255,255,255,0.45)' : '#D9C2BC'}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="10 6 4 4"
              strokeDashoffset={(-eased * 260).toFixed(1)}
              opacity={trackOpacity.toFixed(3)}
            />
          ) : null}

          {/* Wordmark vectorial HAMSCO (se pinta antes del isotipo para revelarse detrás del carrito) */}
          <g
            fill={isNegative ? '#FFFFFF' : '#494842'}
            clipPath={motionActive ? `url(#${wordmarkClipId})` : undefined}
          >
            <path
              className={animated ? 'hamsco-anim-letter hamsco-anim-l1' : undefined}
              d="M89.0 34.0 H96.5 V47.4 H109.5 V34.0 H117.0 V68.0 H109.5 V54.4 H96.5 V68.0 H89.0 Z"
            />
            <path
              className={animated ? 'hamsco-anim-letter hamsco-anim-l2' : undefined}
              fillRule="evenodd"
              d="M133.8 34.0 H141.2 L155.0 68.0 H147.0 L144.0 60.4 H131.0 L128.0 68.0 H120.0 Z M141.6 54.0 L137.5 43.0 L133.4 54.0 Z"
            />
            <path
              className={animated ? 'hamsco-anim-letter hamsco-anim-l3' : undefined}
              d="M158.0 34.0 H166.1 L175.0 48.6 L183.9 34.0 H192.0 V68.0 H184.6 V45.8 L175.0 60.4 H174.8 L165.4 45.8 V68.0 H158.0 Z"
            />
            <path
              className={animated ? 'hamsco-anim-letter hamsco-anim-l4' : undefined}
              d="M210.4 68.6 C204.2 68.6 199.4 66.5 195.8 62.6 L200.2 57.3 C203.2 60.1 206.5 61.7 210.6 61.7 C213.8 61.7 215.7 60.4 215.7 58.3 C215.7 56.3 214.4 55.2 208.8 53.8 C201.8 52.0 197.2 49.9 197.2 43.3 C197.2 37.3 202.0 33.4 209.2 33.4 C214.4 33.4 218.6 35.0 221.9 37.8 L217.9 43.4 C215.0 41.3 212.1 40.1 209.1 40.1 C206.2 40.1 204.6 41.3 204.6 42.9 C204.6 45.1 206.2 46.0 212.0 47.4 C219.1 49.2 223.1 51.7 223.1 57.6 C223.1 64.2 218.0 68.6 210.4 68.6 Z"
            />
            <path
              className={animated ? 'hamsco-anim-letter hamsco-anim-l5' : undefined}
              d="M242.4 68.6 C232.1 68.6 224.8 61.0 224.8 51.0 C224.8 41.0 232.1 33.4 242.6 33.4 C248.8 33.4 252.8 35.6 255.8 38.8 L250.9 44.3 C248.5 41.9 246.0 40.4 242.5 40.4 C236.6 40.4 232.5 45.1 232.5 51.0 C232.5 56.9 236.6 61.6 242.5 61.6 C246.2 61.6 248.7 60.0 251.2 57.6 L256.0 62.5 C252.6 66.2 248.6 68.6 242.4 68.6 Z"
            />
            <path
              className={animated ? 'hamsco-anim-letter hamsco-anim-l6' : undefined}
              fillRule="evenodd"
              d="M274.5 68.6 C264.1 68.6 256.5 61.0 256.5 51.0 C256.5 41.0 264.2 33.4 274.6 33.4 C285.0 33.4 292.6 41.0 292.6 51.0 C292.6 61.0 284.9 68.6 274.5 68.6 Z M274.6 61.6 C280.6 61.6 284.8 56.9 284.8 51.0 C284.8 45.1 280.6 40.4 274.5 40.4 C268.5 40.4 264.3 45.1 264.3 51.0 C264.3 56.9 268.5 61.6 274.6 61.6 Z"
            />
          </g>

          <g transform={motionActive && cartX > 0.01 ? `translate(${cartX.toFixed(2)} 0)` : undefined}>
            {motionActive && streakOpacity > 0.01 ? (
              <g strokeWidth="2" strokeLinecap="round" opacity={streakOpacity.toFixed(3)}>
                <line
                  x1="75"
                  y1="45"
                  x2={(88 + strideAmp * 12).toFixed(1)}
                  y2="45"
                  stroke={isNegative ? '#FCD478' : '#FBA904'}
                />
                <line
                  x1="72"
                  y1="54"
                  x2={(84 + strideAmp * 9).toFixed(1)}
                  y2="54"
                  stroke={isNegative ? 'rgba(255,255,255,0.75)' : '#587CB4'}
                />
                <line
                  x1="74"
                  y1="63"
                  x2={(82 + strideAmp * 7).toFixed(1)}
                  y2="63"
                  stroke={isNegative ? '#FCD478' : '#B45404'}
                />
              </g>
            ) : null}

            <g
              className={animated ? 'hamsco-anim-chassis' : undefined}
              transform={
                motionActive && (Math.abs(chassisY) > 0.01 || Math.abs(chassisTilt) > 0.01)
                  ? `translate(0 ${chassisY.toFixed(2)}) rotate(${chassisTilt.toFixed(2)} 42 76)`
                  : undefined
              }
            >
              <g
                className={animated ? 'hamsco-anim-hamster' : undefined}
                transform={
                  motionActive && (Math.abs(hamsterY) > 0.01 || Math.abs(hamsterTilt) > 0.01)
                    ? `translate(0 ${hamsterY.toFixed(2)}) rotate(${hamsterTilt.toFixed(2)} 41 52)`
                    : undefined
                }
              >
                <g clipPath={`url(#${bodyClipId})`}>
                  <rect
                    x="14"
                    y="5"
                    width="54"
                    height="58"
                    fill={isNegative ? '#FFFFFF' : '#FAF6F2'}
                  />
                  <path
                    d="M16 5 H68 V58 L58 58 C61 48 61.5 37.5 60.2 30.8 C58.6 28.2 54.6 27.8 50.4 28.0 C46.8 28.2 45.6 25.4 44.2 25.2 C42.4 25.0 40.4 27.0 36.6 26.4 C32.6 25.8 29.4 24.2 26.2 25.8 C22.5 27.6 19.2 30.2 16 31.5 Z"
                    fill={isNegative ? '#FFFFFF' : '#EFAA75'}
                    fillOpacity={isNegative ? '0.82' : '1'}
                  />
                </g>

                <path
                  d="M30.0 16.4 C28.6 13.6 30.2 10.2 33.2 10.2 C35.6 10.2 37.0 12.2 36.6 14.4 C35.0 14.8 32.4 16.0 30.0 16.4 Z"
                  fill={isNegative ? '#162044' : '#DFC4BA'}
                  fillOpacity={isNegative ? '0.35' : '1'}
                  stroke={isNegative ? undefined : '#A6897D'}
                  strokeWidth={isNegative ? undefined : '0.6'}
                />
                <path
                  d="M55.2 15.2 C56.2 13.0 58.6 12.6 60.4 14.4 C61.8 15.8 61.4 18.6 59.6 19.6 C58.2 18.0 56.6 16.4 55.2 15.2 Z"
                  fill={isNegative ? '#162044' : '#DFC4BA'}
                  fillOpacity={isNegative ? '0.35' : '1'}
                  stroke={isNegative ? undefined : '#A6897D'}
                  strokeWidth={isNegative ? undefined : '0.6'}
                />

                {!isNegative ? (
                  <path
                    d="M19.8 54.5 C17.5 47.8 17.4 40.4 19.8 33.8 C21.4 29.4 24.2 26.4 26.0 23.8 C25.8 21.6 26.4 19.8 27.6 18.4 C25.2 13.8 27.6 7.8 33.0 7.6 C36.6 7.5 39.2 9.8 39.8 12.2 C43.4 10.6 48.8 11.0 52.4 13.4 C54.6 10.6 59.0 10.0 62.0 12.6 C64.6 14.9 64.4 19.2 61.8 21.8 C63.6 25.0 63.4 28.4 62.6 31.2 C64.4 35.6 64.6 42.2 63.2 48.2 C62.0 53.2 60.0 57.0 58.2 59.2"
                    stroke="#2F2822"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                ) : null}

                {!isNegative ? (
                  <>
                    <ellipse
                      cx="36.2"
                      cy="25.9"
                      rx="3.2"
                      ry="1.8"
                      fill="#F3A9A0"
                      transform="rotate(6 36.2 25.9)"
                    />
                    <ellipse
                      cx="52.0"
                      cy="27.5"
                      rx="3.2"
                      ry="1.8"
                      fill="#F3A9A0"
                      transform="rotate(6 52.0 27.5)"
                    />
                  </>
                ) : null}

                <g className={animated ? 'hamsco-anim-eyes' : undefined}>
                  <ellipse
                    cx="39.5"
                    cy="22.0"
                    rx="2.5"
                    ry="2.7"
                    fill={isNegative ? '#162044' : '#181615'}
                  />
                  <circle cx="40.4" cy="21.2" r="0.95" fill="#FFFFFF" />
                  {!isNegative ? (
                    <circle cx="38.7" cy="23.1" r="0.4" fill="#FFFFFF" opacity="0.65" />
                  ) : null}

                  <ellipse
                    cx="49.5"
                    cy="23.2"
                    rx="2.5"
                    ry="2.7"
                    fill={isNegative ? '#162044' : '#181615'}
                  />
                  <circle cx="48.8" cy="22.4" r="0.95" fill="#FFFFFF" />
                  {!isNegative ? (
                    <circle cx="50.3" cy="24.2" r="0.4" fill="#FFFFFF" opacity="0.65" />
                  ) : null}
                </g>

                <path
                  d="M43.1 24.3 C43.1 23.7 45.3 23.8 45.3 24.5 C45.3 25.2 44.5 25.9 44.2 25.9 C43.8 25.9 43.1 25.0 43.1 24.3 Z"
                  fill={isNegative ? '#162044' : '#2F2822'}
                />
                {!isNegative ? (
                  <path
                    d="M44.2 25.8 V26.9"
                    stroke="#2F2822"
                    strokeWidth="0.85"
                    strokeLinecap="round"
                  />
                ) : null}

                <g
                  className={animated ? 'hamsco-anim-bag' : undefined}
                  transform={
                    motionActive && Math.abs(bagTilt) > 0.01
                      ? `rotate(${bagTilt.toFixed(2)} 40 38)`
                      : undefined
                  }
                >
                  <path
                    d="M39.4 30.8 C40.8 25.8 46.7 26.5 46.6 32.6"
                    stroke={isNegative ? '#162044' : `url(#${bagHandleId})`}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M35.2 29.0 L50.5 33.3 L44.4 50.6 L28.2 46.8 Z"
                    fill={isNegative ? '#162044' : `url(#${bagGradId})`}
                    fillOpacity={isNegative ? '0.72' : '1'}
                  />
                  {!isNegative ? (
                    <path
                      d="M31.0 45.0 H43.4"
                      stroke="#FFFFFF"
                      strokeWidth="1.3"
                      strokeDasharray="1.6 1.0"
                      strokeLinecap="round"
                      opacity="0.85"
                    />
                  ) : null}

                  <path
                    d="M30.5 33.0 C33.4 32.3 35.6 34.0 35.2 36.2 C34.8 38.4 32.0 38.6 30.0 37.0 C29.0 36.0 29.2 33.6 30.5 33.0 Z"
                    fill={isNegative ? '#FFFFFF' : '#E1C5BA'}
                    stroke={isNegative ? undefined : '#B09386'}
                    strokeWidth={isNegative ? undefined : '0.55'}
                  />
                  <path
                    d="M52.8 36.4 C49.9 35.5 47.6 37.0 47.9 39.2 C48.2 41.3 50.9 41.7 53.0 40.1 C54.1 39.1 54.0 37.0 52.8 36.4 Z"
                    fill={isNegative ? '#FFFFFF' : '#E1C5BA'}
                    stroke={isNegative ? undefined : '#B09386'}
                    strokeWidth={isNegative ? undefined : '0.55'}
                  />
                </g>
              </g>

              <g
                stroke={isNegative ? '#FFFFFF' : '#333333'}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <path d="M11.6 48.2 L11.6 42.2 L68.4 42.2 L71.6 31.2 L82.4 25.0" />
                <path d="M68.4 42.2 L61.6 68.4 H56.6" />
                <path d="M61.6 68.4 C65.4 68.4 66.2 71.2 66.2 74.6 C66.2 77.3 64.9 78.4 62.2 78.4 H12.8" />
              </g>

              <path
                d="M7.2 47.2 H60.6 C61.6 47.2 62.1 48.0 61.8 49.0 L55.4 72.8 C55.1 73.7 54.4 74.2 53.5 74.2 H14.5 C13.6 74.2 12.9 73.7 12.6 72.8 L6.2 49.0 C5.9 48.0 6.4 47.2 7.2 47.2 Z"
                fill={isNegative ? '#FFFFFF' : '#FBA904'}
                stroke={isNegative ? '#162044' : undefined}
                strokeWidth={isNegative ? '1.4' : undefined}
              />
            </g>

            {/* Ruedas dobles con efecto profundidad */}
            <g>
              <circle
                cx="24.5"
                cy="89.4"
                r="6.7"
                stroke={isNegative ? '#FFFFFF' : '#333333'}
                strokeOpacity={isNegative ? '0.65' : '1'}
                strokeWidth="3.2"
                fill="none"
              />
              <g
                className={animated ? 'hamsco-anim-wheel-l' : undefined}
                transform={
                  motionActive && Math.abs(wheelDeg) > 0.1
                    ? `rotate(${wheelDeg.toFixed(1)} 18.8 90)`
                    : undefined
                }
              >
                <circle
                  cx="18.8"
                  cy="90.0"
                  r="7.7"
                  fill={isNegative ? '#FFFFFF' : '#FBA904'}
                />
                {animated || wheelHighlightOpacity > 0.01 ? (
                  <>
                    <path
                      d="M18.8 84.6 A5.4 5.4 0 0 1 23.8 88.0"
                      stroke={isNegative ? '#162044' : '#FFF4D1'}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      opacity={
                        animated
                          ? isNegative
                            ? '0.45'
                            : '0.88'
                          : wheelHighlightOpacity.toFixed(3)
                      }
                    />
                    {motionActive ? (
                      <path
                        d="M18.8 95.4 A5.4 5.4 0 0 1 13.8 92.0"
                        stroke={isNegative ? '#162044' : '#B45404'}
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity={(wheelHighlightOpacity * 0.72).toFixed(3)}
                      />
                    ) : null}
                  </>
                ) : null}
              </g>

              <circle
                cx="58.0"
                cy="89.4"
                r="6.7"
                stroke={isNegative ? '#FFFFFF' : '#333333'}
                strokeOpacity={isNegative ? '0.65' : '1'}
                strokeWidth="3.2"
                fill="none"
              />
              <g
                className={animated ? 'hamsco-anim-wheel-r' : undefined}
                transform={
                  motionActive && Math.abs(wheelDeg) > 0.1
                    ? `rotate(${wheelDeg.toFixed(1)} 52.3 90)`
                    : undefined
                }
              >
                <circle
                  cx="52.3"
                  cy="90.0"
                  r="7.7"
                  fill={isNegative ? '#FFFFFF' : '#FBA904'}
                />
                {animated || wheelHighlightOpacity > 0.01 ? (
                  <>
                    <path
                      d="M52.3 84.6 A5.4 5.4 0 0 1 57.3 88.0"
                      stroke={isNegative ? '#162044' : '#FFF4D1'}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      opacity={
                        animated
                          ? isNegative
                            ? '0.45'
                            : '0.88'
                          : wheelHighlightOpacity.toFixed(3)
                      }
                    />
                    {motionActive ? (
                      <path
                        d="M52.3 95.4 A5.4 5.4 0 0 1 47.3 92.0"
                        stroke={isNegative ? '#162044' : '#B45404'}
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity={(wheelHighlightOpacity * 0.72).toFixed(3)}
                      />
                    ) : null}
                  </>
                ) : null}
              </g>
            </g>
          </g>
        </svg>
      )}
    </span>
  )
}
