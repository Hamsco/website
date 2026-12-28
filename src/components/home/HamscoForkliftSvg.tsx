'use client'

import React from 'react'

interface HamscoForkliftSvgProps {
  /** 0 = horquillas abajo, 1 = horquillas elevadas */
  forkLift?: number
  /** Rotación acumulada de ruedas en grados */
  wheelDeg?: number
  /** Dirección visual: 'right' apunta horquillas a la derecha, 'left' a la izquierda */
  facing?: 'right' | 'left'
  /** Muestra una mini carga sobre las horquillas (opcional) */
  carryingCargo?: boolean
  className?: string
}

/**
 * Montacargas industrial HAMSCO® conducido por la mascota oficial (hámster con casco).
 * Vector geométrico limpio alineado a DESIGN.md (#FBA904, #2E2B28, #587CB4, #EFAA75).
 */
export function HamscoForkliftSvg({
  forkLift = 0,
  wheelDeg = 0,
  facing = 'right',
  carryingCargo = false,
  className = 'w-32 h-24',
}: HamscoForkliftSvgProps) {
  const liftOffsetY = -Math.max(0, Math.min(1, forkLift)) * 22
  const flipTransform = facing === 'left' ? 'translate(180 0) scale(-1 1)' : undefined

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g transform={flipTransform}>
        {/* Sombra de piso */}
        <ellipse cx="78" cy="112" rx="60" ry="5" fill="#2E2B28" fillOpacity="0.18" />

        {/* Baliza de seguridad ámbar en techo */}
        <circle
          cx="52"
          cy="14"
          r="9"
          fill="#FBA904"
          fillOpacity="0.28"
          className="hamsco-beacon-glow"
        />
        <rect x="47" y="12" width="10" height="7" rx="3" fill="#FBA904" stroke="#2E2B28" strokeWidth="1.5" />

        {/* Jaula de seguridad / Cabina */}
        <path
          d="M28 74 V26 C28 21 31 19 36 19 H84 C89 19 92 22 94 27 L102 68"
          stroke="#2E2B28"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="36" y1="22" x2="86" y2="22" stroke="#587CB4" strokeWidth="2" />

        {/* Mascota HAMSCO conduciendo con casco de seguridad */}
        <g transform="translate(36 26) scale(0.84)">
          {/* Orejas */}
          <circle cx="15" cy="18" r="7" fill="#EFAA75" stroke="#2E2B28" strokeWidth="2" />
          <circle cx="15" cy="18" r="3.5" fill="#DFC4BA" />
          <circle cx="43" cy="18" r="7" fill="#EFAA75" stroke="#2E2B28" strokeWidth="2" />
          <circle cx="43" cy="18" r="3.5" fill="#DFC4BA" />
          {/* Cuerpo y cara redonda del hámster */}
          <ellipse cx="29" cy="40" rx="22" ry="20" fill="#EFAA75" stroke="#2E2B28" strokeWidth="2.2" />
          <ellipse cx="31" cy="45" rx="15" ry="13" fill="#FAF6F2" />
          {/* Casco industrial amarillo HAMSCO */}
          <path
            d="M12 18 C14 5 44 5 46 18 Z"
            fill="#FBA904"
            stroke="#2E2B28"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <rect x="9" y="16" width="42" height="4.5" rx="2.2" fill="#FCD478" stroke="#2E2B28" strokeWidth="1.8" />
          <path d="M26 7 H32 V16 H26 Z" fill="#B45404" fillOpacity="0.35" />
          {/* Ojos brillantes */}
          <circle cx="25" cy="30" r="2.7" fill="#181615" />
          <circle cx="26" cy="29" r="0.95" fill="#FFFFFF" />
          <circle cx="38" cy="30" r="2.7" fill="#181615" />
          <circle cx="39" cy="29" r="0.95" fill="#FFFFFF" />
          {/* Mejillas rosadas y nariz */}
          <ellipse cx="19.5" cy="34.5" rx="3.5" ry="2" fill="#F3A9A0" />
          <ellipse cx="43" cy="34.5" rx="3.5" ry="2" fill="#F3A9A0" />
          <path d="M30 33.5 C30 32.5 33.5 32.5 33.5 33.5 C33.5 34.7 31.8 35.6 31.8 35.6 C31.8 35.6 30 34.7 30 33.5 Z" fill="#2E2B28" />
          {/* Manita al volante */}
          <ellipse cx="47" cy="43" rx="5.5" ry="3.8" fill="#E1C5BA" stroke="#2E2B28" strokeWidth="1.6" />
        </g>

        {/* Volante y columna de dirección */}
        <line x1="88" y1="68" x2="77" y2="52" stroke="#2E2B28" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="71" y1="53" x2="83" y2="49" stroke="#2E2B28" strokeWidth="3.4" strokeLinecap="round" />

        {/* Asiento */}
        <path d="M35 72 V54 C35 51 37 50 40 50 H44 V72 Z" fill="#2E2B28" />

        {/* Chasis y contrapeso ámbar HAMSCO */}
        <path
          d="M16 74 C16 68 20 65 26 65 H100 C105 65 108 68 108 73 V95 C108 98 105 100 101 100 H22 C17 100 14 96 14 91 L16 74 Z"
          fill="#FBA904"
          stroke="#2E2B28"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Contrapeso trasero oscuro */}
        <path
          d="M16 74 C16 68 20 65 26 65 H36 V100 H22 C17 100 14 96 14 91 L16 74 Z"
          fill="#2E2B28"
        />
        {/* Franja industrial azul acero y sello H */}
        <rect x="40" y="75" width="58" height="10" rx="3" fill="#587CB4" />
        <rect x="46" y="78" width="24" height="4" rx="2" fill="#FCD478" />
        <circle cx="90" cy="80" r="2.6" fill="#FFFFFF" />

        {/* Mástil hidráulico vertical */}
        <rect x="109" y="18" width="8.5" height="84" rx="2.5" fill="#2E2B28" />
        <rect x="112" y="23" width="2.8" height="72" rx="1.4" fill="#587CB4" />

        {/* Carro móvil + Horquillas de acero */}
        <g transform={`translate(0 ${liftOffsetY.toFixed(1)})`}>
          {/* Respaldo de carga */}
          <rect x="117" y="64" width="6.5" height="36" rx="1.8" fill="#494842" stroke="#2E2B28" strokeWidth="1.6" />
          {/* Horquillas horizontales */}
          <path
            d="M123 93 H172 C174 93 175 94.5 175 96 C175 97.8 173.8 99 171 99 H120 V93 Z"
            fill="#3E3A36"
            stroke="#2E2B28"
            strokeWidth="1.5"
          />

          {/* Mini caja/tarima opcional sobre horquillas */}
          {carryingCargo ? (
            <g transform="translate(125 60)">
              {/* Mini caja cartón */}
              <rect x="4" y="4" width="38" height="24" rx="2.5" fill="#D9B282" stroke="#7A4F24" strokeWidth="1.6" />
              <rect x="19" y="4" width="8" height="24" fill="#FBA904" fillOpacity="0.6" />
              {/* Mini tarima madera */}
              <rect x="1" y="28" width="44" height="5" rx="1" fill="#C9965B" stroke="#7A4F24" strokeWidth="1.2" />
            </g>
          ) : null}
        </g>

        {/* Rueda trasera */}
        <g transform={`rotate(${wheelDeg.toFixed(1)} 36 100)`}>
          <circle cx="36" cy="100" r="13.5" fill="#2E2B28" />
          <circle cx="36" cy="100" r="6.8" fill="#FBA904" />
          <line x1="36" y1="93.5" x2="36" y2="106.5" stroke="#2E2B28" strokeWidth="2" />
          <line x1="29.5" y1="100" x2="42.5" y2="100" stroke="#2E2B28" strokeWidth="2" />
        </g>

        {/* Rueda delantera (más grande) */}
        <g transform={`rotate(${wheelDeg.toFixed(1)} 94 98)`}>
          <circle cx="94" cy="98" r="15.5" fill="#2E2B28" />
          <circle cx="94" cy="98" r="8" fill="#FBA904" />
          <line x1="94" y1="90.5" x2="94" y2="105.5" stroke="#2E2B28" strokeWidth="2.2" />
          <line x1="86.5" y1="98" x2="101.5" y2="98" stroke="#2E2B28" strokeWidth="2.2" />
        </g>
      </g>
    </svg>
  )
}

/**
 * Caja de pallet con la mascota de Hamsco asomándose (para botón Volver al inicio).
 */
export function HamscoMascotCrateSvg({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Mascota Hamsco asomándose por arriba de la caja de pallet */}
      <g transform="translate(20 2) scale(0.95)">
        {/* Orejas */}
        <circle cx="13" cy="18" r="6.5" fill="#EFAA75" stroke="#2E2B28" strokeWidth="2" />
        <circle cx="13" cy="18" r="3.2" fill="#DFC4BA" />
        <circle cx="45" cy="18" r="6.5" fill="#EFAA75" stroke="#2E2B28" strokeWidth="2" />
        <circle cx="45" cy="18" r="3.2" fill="#DFC4BA" />
        {/* Cabeza */}
        <ellipse cx="29" cy="29" rx="20" ry="17" fill="#EFAA75" stroke="#2E2B28" strokeWidth="2.1" />
        <ellipse cx="29" cy="34" rx="14" ry="10" fill="#FAF6F2" />
        {/* Casco amarillo */}
        <path
          d="M14 16 C16 4 42 4 44 16 Z"
          fill="#FBA904"
          stroke="#2E2B28"
          strokeWidth="2"
        />
        <rect x="11" y="14" width="36" height="4" rx="2" fill="#FCD478" stroke="#2E2B28" strokeWidth="1.6" />
        {/* Ojos */}
        <circle cx="22.5" cy="26.5" r="2.6" fill="#181615" />
        <circle cx="23.4" cy="25.6" r="0.9" fill="#FFFFFF" />
        <circle cx="35.5" cy="26.5" r="2.6" fill="#181615" />
        <circle cx="36.4" cy="25.6" r="0.9" fill="#FFFFFF" />
        {/* Mejillas y sonrisa */}
        <ellipse cx="17" cy="30.5" rx="3.2" ry="1.8" fill="#F3A9A0" />
        <ellipse cx="41" cy="30.5" rx="3.2" ry="1.8" fill="#F3A9A0" />
        <path d="M27.3 29.5 C27.3 28.6 30.7 28.6 30.7 29.5 C30.7 30.6 29 31.4 29 31.4 C29 31.4 27.3 30.6 27.3 29.5 Z" fill="#2E2B28" />
        <path d="M26 33 Q29 35.8 32 33" stroke="#2E2B28" strokeWidth="1.5" strokeLinecap="round" />
        {/* Patitas apoyadas en borde de la caja */}
        <ellipse cx="14" cy="40.5" rx="5" ry="3.2" fill="#E1C5BA" stroke="#2E2B28" strokeWidth="1.6" />
        <ellipse cx="44" cy="40.5" rx="5" ry="3.2" fill="#E1C5BA" stroke="#2E2B28" strokeWidth="1.6" />
      </g>

      {/* Caja de madera tipo crate */}
      <rect
        x="11"
        y="40"
        width="74"
        height="41"
        rx="5"
        fill="#DDA86E"
        stroke="#6B441D"
        strokeWidth="2.4"
      />
      {/* Listones horizontales de madera */}
      <line x1="12" y1="53" x2="84" y2="53" stroke="#8C5D2D" strokeWidth="1.8" />
      <line x1="12" y1="67" x2="84" y2="67" stroke="#8C5D2D" strokeWidth="1.8" />
      {/* Marcos laterales */}
      <rect x="11" y="40" width="9" height="41" rx="2" fill="#C99256" stroke="#6B441D" strokeWidth="1.6" />
      <rect x="76" y="40" width="9" height="41" rx="2" fill="#C99256" stroke="#6B441D" strokeWidth="1.6" />

      {/* Placa frontal con flecha ARRIBA */}
      <rect x="27" y="46" width="42" height="29" rx="4" fill="#FFFDF9" stroke="#6B441D" strokeWidth="1.6" />
      <path
        d="M48 52 V69 M41 59 L48 52 L55 59"
        stroke="#B45404"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Base de pallet con 3 tacones para horquillas */}
      <rect x="7" y="81" width="82" height="5.5" rx="1.5" fill="#C99256" stroke="#6B441D" strokeWidth="1.8" />
      <rect x="10" y="86.5" width="14" height="7" rx="1.2" fill="#8C5D2D" stroke="#5A3614" strokeWidth="1.5" />
      <rect x="41" y="86.5" width="14" height="7" rx="1.2" fill="#8C5D2D" stroke="#5A3614" strokeWidth="1.5" />
      <rect x="72" y="86.5" width="14" height="7" rx="1.2" fill="#8C5D2D" stroke="#5A3614" strokeWidth="1.5" />
    </svg>
  )
}
