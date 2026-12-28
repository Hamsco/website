'use client'

import Link from 'next/link'
import { ArrowRight, MoveHorizontal, Rotate3d } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

import { HamscoLoader } from './HamscoLoader'
import { buildPalletScene, PALLET_PRESETS } from './pallet3d/buildPalletScene'

interface HeroPalletScrollSectionProps {
  children: React.ReactNode
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

export function HeroPalletScrollSection({ children }: HeroPalletScrollSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const canvasHostRef = useRef<HTMLDivElement | null>(null)
  const progressBarRef = useRef<HTMLDivElement | null>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [webglReady, setWebglReady] = useState(false)
  const [webglFailed, setWebglFailed] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  // Continuous animation refs (zero React re-renders during scroll)
  const targetProgressRef = useRef(0)
  const currentProgressRef = useRef(0)
  const activeIndexRef = useRef(0)
  const manualOverrideRef = useRef<number | null>(null)
  const overrideScrollYRef = useRef(0)

  // Pointer orbit refs
  const dragActiveRef = useRef(false)
  const dragLastXRef = useRef(0)
  const dragLastYRef = useRef(0)
  const dragOffsetXRef = useRef(0)
  const dragOffsetYRef = useRef(0)
  const dragTargetXRef = useRef(0)
  const dragTargetYRef = useRef(0)
  const isVisibleRef = useRef(true)

  // Sync window scroll position -> targetProgressRef (0..1)
  useEffect(() => {
    const computeProgress = () => {
      const section = sectionRef.current
      if (!section) return

      const rect = section.getBoundingClientRect()
      const viewportH = window.innerHeight || 1
      const isDesktopSticky = window.matchMedia('(min-width: 1024px)').matches

      let rawProgress = 0
      if (isDesktopSticky) {
        const stickyOffset = 94
        const scrollableDistance = Math.max(1, rect.height - (viewportH - stickyOffset))
        rawProgress = clamp((stickyOffset - rect.top) / scrollableDistance, 0, 1)
      } else {
        // Compact mobile/tablet flow: smoothly rotate pallet as user scrolls past hero
        const travel = Math.max(1, rect.height + viewportH * 0.35)
        rawProgress = clamp((viewportH * 0.25 - rect.top) / travel, 0, 1)
      }

      // Clear manual pill override once user actively scrolls again
      if (manualOverrideRef.current !== null) {
        if (isDesktopSticky || Math.abs(window.scrollY - overrideScrollYRef.current) > 12) {
          manualOverrideRef.current = null
        }
      }

      targetProgressRef.current = manualOverrideRef.current ?? rawProgress

      // Direct DOM update for buttery 60fps progress bar
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, targetProgressRef.current)})`
      }

      const nextIdx =
        targetProgressRef.current < 0.34 ? 0 : targetProgressRef.current < 0.68 ? 1 : 2
      if (nextIdx !== activeIndexRef.current) {
        activeIndexRef.current = nextIdx
        setActiveIndex(nextIdx)
      }
    }

    computeProgress()
    window.addEventListener('scroll', computeProgress, { passive: true })
    window.addEventListener('resize', computeProgress, { passive: true })
    return () => {
      window.removeEventListener('scroll', computeProgress)
      window.removeEventListener('resize', computeProgress)
    }
  }, [])

  // Mount Three.js WebGL scene inside canvasHostRef
  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.06
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'

    host.innerHTML = ''
    host.appendChild(renderer.domElement)

    const bundle = buildPalletScene()
    const { scene, camera, stagePivot, haulerGroup, mascotRig, rigs, floorTex, bayWallGroup } =
      bundle

    const handleResize = () => {
      const w = host.clientWidth || 520
      const h = host.clientHeight || 440
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }

    handleResize()
    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(host)

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          isVisibleRef.current = entry.isIntersecting
        }
      },
      { rootMargin: '300px' },
    )
    if (stageRef.current) {
      visibilityObserver.observe(stageRef.current)
    }

    setWebglReady(true)

    let rafId = 0
    const timer = new THREE.Timer()
    timer.connect(document)

    // Dynamic physics accumulators for lively inertia & hydraulic hauling feel
    let smoothedVel = 0
    let swayAngle = 0
    let swayVel = 0
    let floorRoll = 0
    let lastStageIndex = 0
    let pumpBoost = 0

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      timer.update()
      if (!isVisibleRef.current) return

      const dt = clamp(timer.getDelta(), 0.001, 0.05)
      const elapsed = timer.getElapsed()
      const motionScale = reducedMotion ? 0.35 : 1.0

      // Critically-damped smooth interpolation toward scroll progress
      const prevProgress = currentProgressRef.current
      const smoothFactor = reducedMotion ? 1 : 1 - Math.exp(-7.8 * dt)
      currentProgressRef.current +=
        (targetProgressRef.current - currentProgressRef.current) * smoothFactor

      const dragSmooth = reducedMotion ? 1 : 1 - Math.exp(-11 * dt)
      dragOffsetXRef.current += (dragTargetXRef.current - dragOffsetXRef.current) * dragSmooth
      dragOffsetYRef.current += (dragTargetYRef.current - dragOffsetYRef.current) * dragSmooth

      const p = currentProgressRef.current
      const instantVel = (p - prevProgress) / dt
      const velSmooth = 1 - Math.exp(-10 * dt)
      smoothedVel += (instantVel - smoothedVel) * velSmooth

      // Combine scroll velocity + lively continuous warehouse haul
      const scrollIntensity = clamp(Math.abs(smoothedVel) * 2.2, 0, 1.8)
      const stageFloat = p * (rigs.length - 1) // 0 .. 2
      const nearestIdx = clamp(Math.round(stageFloat), 0, rigs.length - 1)

      // Trigger energetic hydraulic pump burst whenever switching to another origin pallet
      if (nearestIdx !== lastStageIndex) {
        lastStageIndex = nearestIdx
        pumpBoost = 1
      }
      pumpBoost = Math.max(0, pumpBoost - dt * 1.45)

      // Clearly visible rolling warehouse bay floor & background wall ribs
      const haulRate = (0.42 + smoothedVel * 3.2) * motionScale
      floorRoll += haulRate * dt
      floorTex.offset.x = floorRoll
      const wallPhase = (((floorRoll * 1.8) % 0.84) + 0.84) % 0.84
      bayWallGroup.position.x = -wallPhase

      // Spring-damped carton inertia sway (visibly reacts to mascot stride & scroll speed)
      const strideRock = Math.sin(elapsed * 7.4 * motionScale) * 0.022 * motionScale
      const swayTarget = clamp(-smoothedVel * 0.22, -0.14, 0.14) * motionScale + strideRock
      const springForce = (swayTarget - swayAngle) * 32 - swayVel * 5.8
      swayVel += springForce * dt
      swayAngle += swayVel * dt

      // Update Hamsco mascot & hydraulic pallet jack animation
      const transitionProximity = 1 - Math.min(1, Math.abs(stageFloat - Math.round(stageFloat)) * 2.4)
      const pumpPulse = clamp(pumpBoost + (1 - transitionProximity) * 0.42, 0, 1)

      mascotRig.update(dt, elapsed, {
        speed: smoothedVel * 2.6,
        intensity: scrollIntensity,
        pumpPulse,
        reducedMotion,
      })

      // Visible rhythmic forward/back pushing surge as mascot hauls the pallet
      const pushSurge =
        Math.sin(elapsed * 3.7 * motionScale) * 0.055 * motionScale +
        clamp(smoothedVel * 0.34, -0.22, 0.22)
      haulerGroup.position.x = 0.22 + pushSurge

      // Positive base angle (+0.34 rad) places Hamsco mascot in front-left foreground,
      // 100% unobstructed, while dynamically steering the pallet on scroll + full 360° drag
      const idleSteer = Math.sin(elapsed * 0.85 * motionScale) * 0.11 * motionScale
      const scrollSteer = 0.34 + Math.sin(p * Math.PI * 2.0) * 0.38 - p * 0.22
      stagePivot.rotation.y = scrollSteer + dragOffsetXRef.current + idleSteer

      // Dynamic camera choreography framing both mascot & loaded pallet cleanly
      const camY = 1.62 + Math.sin(p * Math.PI) * 0.16 + dragOffsetYRef.current * 0.55
      const camZ = 4.82 - Math.sin(p * Math.PI) * 0.18
      camera.position.set(0, clamp(camY, 1.15, 2.55), camZ)
      camera.lookAt(0, 0.68, 0)

      // Smoothly transition between Costco, Amazon & Walmart pallets on the hydraulic forks
      rigs.forEach((rig, idx) => {
        const offset = idx - stageFloat // 0 when active
        const absOff = Math.abs(offset)

        if (absOff > 0.92) {
          rig.root.visible = false
          return
        }

        rig.root.visible = true
        const focus = clamp(1 - absOff * 1.15, 0, 1)
        const easeFocus = focus * focus * (3 - 2 * focus)

        // Incoming/outgoing pallet slides cleanly off/onto the fork tips (+X) & bay side (Z),
        // keeping 100% clear of the Hamsco mascot standing at -X
        rig.root.position.x = Math.abs(offset) * 0.65
        rig.root.position.z = offset * 2.35
        rig.root.position.y = (1 - easeFocus) * -0.04
        rig.root.scale.setScalar(0.76 + easeFocus * 0.24)

        // Apply physical acceleration + stride sway to the stacked cargo
        rig.cargoGroup.rotation.z = swayAngle * easeFocus

        // Lively animated bounce on stacked tiers as mascot pushes & pumps the pallet
        const haulJostle =
          (Math.abs(Math.sin(elapsed * 7.4 * motionScale)) * 0.008 +
            pumpBoost * 0.028 +
            scrollIntensity * 0.012) *
          easeFocus *
          motionScale

        rig.cartons.forEach(({ mesh, restY, tier }) => {
          mesh.position.y = restY + tier * haulJostle
        })
        rig.wrapGroup.scale.y = 1 + haulJostle * 2.2
      })

      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      timer.dispose()
      bundle.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [])

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    dragActiveRef.current = true
    dragLastXRef.current = e.clientX
    dragLastYRef.current = e.clientY
    setIsDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragActiveRef.current) return
    const dx = e.clientX - dragLastXRef.current
    const dy = e.clientY - dragLastYRef.current
    dragLastXRef.current = e.clientX
    dragLastYRef.current = e.clientY
    dragTargetXRef.current += dx * 0.0095
    dragTargetYRef.current = clamp(dragTargetYRef.current + dy * 0.0055, -0.55, 0.75)
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragActiveRef.current) return
    dragActiveRef.current = false
    setIsDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  function jumpToPallet(index: number) {
    const targetP = index / (PALLET_PRESETS.length - 1)
    const section = sectionRef.current
    const isDesktopSticky = window.matchMedia('(min-width: 1024px)').matches

    if (section && isDesktopSticky) {
      manualOverrideRef.current = null
      const stickyOffset = 94
      const sectionTopDoc = section.getBoundingClientRect().top + window.scrollY
      const scrollableDistance = Math.max(
        1,
        section.offsetHeight - (window.innerHeight - stickyOffset),
      )
      const targetScrollY = sectionTopDoc - stickyOffset + targetP * scrollableDistance
      window.scrollTo({ top: Math.max(0, targetScrollY), behavior: 'smooth' })
    } else {
      // On mobile/tablet jump smoothly directly inside the 3D showcase
      manualOverrideRef.current = targetP
      overrideScrollYRef.current = window.scrollY
      targetProgressRef.current = targetP
      activeIndexRef.current = index
      setActiveIndex(index)
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, targetP)})`
      }
    }
  }

  const activePreset = PALLET_PRESETS[activeIndex] ?? PALLET_PRESETS[0]

  return (
    <section
      ref={sectionRef}
      className="relative bg-[var(--hamsco-canvas)] border-b border-[var(--hamsco-sand)] lg:min-h-[215vh]"
    >
      <div className="lg:sticky lg:top-[94px] lg:min-h-[calc(100vh-94px)] flex items-center py-10 md:py-12 lg:py-8">
        <div className="hamsco-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Columna izquierda: copy y CTAs del CMS */}
            <div className="lg:col-span-6 space-y-5">{children}</div>

            {/* Columna derecha: contenedor 3D de pallets controlado por scroll */}
            <div className="lg:col-span-6">
              <div
                ref={stageRef}
                className="rounded-[16px] border border-[var(--hamsco-sand)] bg-[#F6F2EA] overflow-hidden flex flex-col"
              >
                {/* Barra superior informativa */}
                <div className="px-4 py-3 bg-white border-b border-[var(--hamsco-sand)]/80 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-sm text-[var(--hamsco-ink-strong)] truncate">
                      Tarima {activePreset.name} · {activePreset.cargoLabel}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--hamsco-ink-muted)] shrink-0">
                    <Rotate3d className="w-3.5 h-3.5 text-[var(--hamsco-amber-deep)]" aria-hidden="true" />
                    <span className="hidden sm:inline">Scroll o arrastra 360°</span>
                    <span className="sm:hidden">Arrastra 360°</span>
                  </span>
                </div>

                {/* Lienzo 3D interactivo */}
                <div
                  role="region"
                  aria-label={`Contenedor 3D interactivo de pallets: mostrando tarima ${activePreset.name}`}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`relative w-full h-[320px] sm:h-[380px] lg:h-[430px] select-none touch-pan-y ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                >
                  {webglFailed ? (
                    <div className="w-full h-full relative">
                      <img
                        src={activePreset.fallbackImage}
                        alt={`Tarima de liquidación ${activePreset.name} en Hamsco Store México`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <>
                      <div ref={canvasHostRef} className="w-full h-full" />
                      {!webglReady ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-[#F6F2EA]">
                          <HamscoLoader variant="inline" label="Cargando tarimas 3D…" />
                        </div>
                      ) : null}
                    </>
                  )}

                  {/* Etiqueta discreta de interacción en esquina inferior derecha */}
                  <div className="pointer-events-none absolute bottom-3 right-3 hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 border border-[var(--hamsco-sand)]/80 text-[11px] font-semibold text-[var(--hamsco-ink-muted)]">
                    <MoveHorizontal className="w-3.5 h-3.5 text-[var(--hamsco-blue-slate-text)]" aria-hidden="true" />
                    <span>Desplaza para mover la tarima</span>
                  </div>
                </div>

                {/* Barra de progreso continuo de scroll */}
                <div
                  className="h-1 w-full bg-[var(--hamsco-sand)]/45 overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    ref={progressBarRef}
                    className="h-full w-full origin-left bg-[var(--hamsco-amber)] transition-transform duration-75 will-change-transform"
                    style={{ transform: 'scaleX(0.06)' }}
                  />
                </div>

                {/* Controles de origen y enlace directo al catálogo */}
                <div className="px-4 py-3 bg-white border-t border-[var(--hamsco-sand)]/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Seleccionar tarima por origen">
                    {PALLET_PRESETS.map((preset, idx) => {
                      const active = idx === activeIndex
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => jumpToPallet(idx)}
                          className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--hamsco-amber-soft)] border-[var(--hamsco-amber-deep)] text-[var(--hamsco-ink-strong)]'
                              : 'bg-[var(--hamsco-surface)] border-[var(--hamsco-sand)] text-[var(--hamsco-ink-muted)] hover:border-[var(--hamsco-amber-deep)] hover:text-[var(--hamsco-ink-strong)]'
                          }`}
                        >
                          {preset.name}
                        </button>
                      )
                    })}
                  </div>

                  <Link
                    href={activePreset.catalogHref}
                    className="hamsco-link text-xs py-1 whitespace-nowrap"
                  >
                    <span>Ver lotes {activePreset.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
