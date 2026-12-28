'use client'

import { ArrowDown } from 'lucide-react'
import React from 'react'

interface CoverScrollCueProps {
  label: string
  targetId?: string
}

export function CoverScrollCue({ label, targetId }: CoverScrollCueProps) {
  function handleScrollDown() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth'

    if (targetId) {
      const target = document.getElementById(targetId)
      if (target) {
        const headerH =
          parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue('--hamsco-header-h'),
          ) || 84
        const top = target.getBoundingClientRect().top + window.scrollY - headerH
        window.scrollTo({ top: Math.max(0, Math.round(top)), behavior })
        return
      }
    }

    const headerH =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--hamsco-header-h'),
      ) || 84
    const targetY = Math.max(0, Math.round((window.innerHeight || 800) - headerH))
    window.scrollTo({ top: targetY, behavior })
  }

  return (
    <button
      type="button"
      onClick={handleScrollDown}
      className="group inline-flex items-center gap-2.5 min-h-[44px] px-1 text-xs font-semibold tracking-[0.04em] text-[var(--hamsco-ink-strong)] hover:text-[var(--hamsco-amber-deep)] transition-colors cursor-pointer"
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className="w-7 h-7 rounded-full border border-[var(--hamsco-control-border)] bg-white flex items-center justify-center group-hover:border-[var(--hamsco-amber-deep)] group-hover:bg-[var(--hamsco-amber-soft)]/50 transition-colors"
      >
        <ArrowDown className="w-3.5 h-3.5 hamsco-scroll-nudge" />
      </span>
    </button>
  )
}
