'use client'

import React, { useEffect, useRef } from 'react'

interface ScatterHeadlineProps {
  text: string
  className?: string
}

interface CharPhysics {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
  scale: number
  heat: number
}

/**
 * Titular interactivo de portada:
 * Las letras se dispersan físicamente desde la posición del cursor
 * y regresan suavemente a su lugar con resorte amortiguado.
 */
export function ScatterHeadline({ text, className = '' }: ScatterHeadlineProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const charRefs = useRef<(HTMLSpanElement | null)[]>([])
  const physicsRef = useRef<CharPhysics[]>([])
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  })
  const rafRef = useRef<number>(0)
  const reducedMotionRef = useRef<boolean>(false)
  const coarsePointerRef = useRef<boolean>(false)

  const words = text.split(' ')

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqCoarse = window.matchMedia('(pointer: coarse)')
    const sync = () => {
      reducedMotionRef.current = mqReduced.matches
      coarsePointerRef.current = mqCoarse.matches
    }
    sync()
    mqReduced.addEventListener('change', sync)
    mqCoarse.addEventListener('change', sync)
    return () => {
      mqReduced.removeEventListener('change', sync)
      mqCoarse.removeEventListener('change', sync)
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  function ensurePhysicsCount(total: number) {
    if (physicsRef.current.length !== total) {
      physicsRef.current = Array.from({ length: total }, () => ({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        scale: 1,
        heat: 0,
      }))
    }
  }

  function startLoop() {
    if (rafRef.current || reducedMotionRef.current || coarsePointerRef.current) return

    const step = () => {
      const spans = charRefs.current
      const states = physicsRef.current
      const pointer = pointerRef.current
      const radius = 148
      let stillMoving = false

      for (let i = 0; i < spans.length; i++) {
        const el = spans[i]
        const st = states[i]
        if (!el || !st) continue

        let targetX = 0
        let targetY = 0
        let targetRot = 0
        let targetScale = 1
        let targetHeat = 0

        if (pointer.active) {
          const rect = el.getBoundingClientRect()
          // Centro en reposo (compensando el desplazamiento actual)
          const restCx = rect.left + rect.width * 0.5 - st.x
          const restCy = rect.top + rect.height * 0.5 - st.y
          const dx = restCx - pointer.x
          const dy = restCy - pointer.y
          const dist = Math.hypot(dx, dy)

          if (dist < radius) {
            const strength = Math.pow(1 - dist / radius, 1.55)
            const angle = dist > 0.5 ? Math.atan2(dy, dx) : (i % 2 === 0 ? -1 : 1) * 0.9
            const push = strength * 42
            targetX = Math.cos(angle) * push
            targetY = Math.sin(angle) * push - strength * 9
            targetRot = Math.cos(angle + i * 0.65) * strength * 20
            targetScale = 1 + strength * 0.09
            targetHeat = strength
          }
        }

        const stiffness = 0.16
        const damping = 0.74
        st.vx = (st.vx + (targetX - st.x) * stiffness) * damping
        st.vy = (st.vy + (targetY - st.y) * stiffness) * damping
        st.vrot = (st.vrot + (targetRot - st.rot) * stiffness) * damping

        st.x += st.vx
        st.y += st.vy
        st.rot += st.vrot
        st.scale += (targetScale - st.scale) * 0.22
        st.heat += (targetHeat - st.heat) * 0.2

        const activeDelta =
          Math.abs(st.x) > 0.08 ||
          Math.abs(st.y) > 0.08 ||
          Math.abs(st.vx) > 0.05 ||
          Math.abs(st.vy) > 0.05 ||
          Math.abs(st.rot) > 0.08 ||
          st.heat > 0.02

        if (activeDelta) {
          stillMoving = true
          el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) rotate(${st.rot.toFixed(2)}deg) scale(${st.scale.toFixed(3)})`
          el.style.color =
            st.heat > 0.18
              ? st.heat > 0.52
                ? 'var(--hamsco-amber-deep)'
                : '#7C410C'
              : ''
        } else if (st.x !== 0 || st.y !== 0 || st.rot !== 0 || st.heat !== 0) {
          st.x = 0
          st.y = 0
          st.vx = 0
          st.vy = 0
          st.rot = 0
          st.vrot = 0
          st.scale = 1
          st.heat = 0
          el.style.transform = ''
          el.style.color = ''
        }
      }

      if (stillMoving || pointer.active) {
        rafRef.current = window.requestAnimationFrame(step)
      } else {
        rafRef.current = 0
      }
    }

    rafRef.current = window.requestAnimationFrame(step)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLHeadingElement>) {
    if (e.pointerType !== 'mouse' || coarsePointerRef.current) return
    pointerRef.current.x = e.clientX
    pointerRef.current.y = e.clientY
    pointerRef.current.active = true
    startLoop()
  }

  function handlePointerLeave() {
    if (!pointerRef.current.active) return
    pointerRef.current.active = false
    startLoop()
  }

  let globalCharIndex = 0
  const totalChars = text.replace(/\s+/g, '').length
  ensurePhysicsCount(totalChars)

  return (
    <h1
      ref={headingRef}
      aria-label={text}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`select-none cursor-default ${className}`}
    >
      {words.map((word, wordIdx) => (
        <React.Fragment key={`${word}-${wordIdx}`}>
          <span className="inline-block whitespace-nowrap" aria-hidden="true">
            {Array.from(word).map((char, charIdx) => {
              const idx = globalCharIndex++
              return (
                <span
                  key={`${wordIdx}-${charIdx}`}
                  ref={(node) => {
                    charRefs.current[idx] = node
                  }}
                  className="inline-block will-change-transform transition-colors duration-150"
                >
                  {char}
                </span>
              )
            })}
          </span>
          {wordIdx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </h1>
  )
}
