import React from 'react'

interface SocialBrandIconProps {
  platformSlug: string
  className?: string
}

/**
 * Iconos vectoriales oficiales por red social / plataforma
 * (Instagram, Facebook, TikTok, Google My Business, Maps, YouTube, WhatsApp, LinkedIn, X, Enlace).
 */
export function SocialBrandIcon({ platformSlug, className = 'w-5 h-5' }: SocialBrandIconProps) {
  switch (platformSlug.toLowerCase()) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M13.5 21v-7.5h2.55l.38-2.95H13.5V8.67c0-.85.24-1.43 1.46-1.43h1.56V4.6c-.27-.04-1.2-.12-2.28-.12-2.26 0-3.8 1.38-3.8 3.91v2.16H7.88v2.95h2.56V21h3.06Z" />
        </svg>
      )

    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <circle cx="12" cy="12" r="4.1" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="17.3" cy="6.7" r="1.35" fill="currentColor" />
        </svg>
      )

    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M16.82 5.93A4.72 4.72 0 0 1 15.1 3h-2.98v12.16a2.38 2.38 0 1 1-1.66-2.27V9.83a5.36 5.36 0 1 0 4.64 5.31V9.31a7.65 7.65 0 0 0 4.46 1.43V7.78a4.72 4.72 0 0 1-2.74-1.85Z" />
        </svg>
      )

    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M21.58 7.19a2.76 2.76 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.76 2.76 0 0 0 2.42 7.2 28.9 28.9 0 0 0 2 12a28.9 28.9 0 0 0 .42 4.81 2.76 2.76 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.76 2.76 0 0 0 1.94-1.95A28.9 28.9 0 0 0 22 12a28.9 28.9 0 0 0-.42-4.81ZM10 15.15V8.85L15.4 12 10 15.15Z" />
        </svg>
      )

    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12.04 3a8.96 8.96 0 0 0-7.79 13.4L3 21l4.75-1.24A8.96 8.96 0 1 0 12.04 3Zm0 16.4c-1.42 0-2.81-.38-4.02-1.1l-.29-.17-2.82.74.75-2.75-.19-.28a7.44 7.44 0 1 1 6.57 3.56Zm4.08-5.57c-.22-.11-1.32-.65-1.52-.72-.2-.07-.35-.11-.5.11-.15.22-.57.72-.7.87-.13.15-.26.17-.48.06a6.06 6.06 0 0 1-2.99-2.61c-.22-.39.22-.36.64-1.2.07-.15.04-.28-.02-.39-.06-.11-.5-1.2-.68-1.64-.18-.43-.36-.37-.5-.38h-.43c-.15 0-.39.06-.59.28-.2.22-.78.76-.78 1.85s.8 2.15.91 2.3c.11.15 1.57 2.4 3.81 3.37.53.23.95.37 1.27.47.53.17 1.02.15 1.4.09.43-.06 1.32-.54 1.5-1.06.19-.52.19-.97.13-1.06-.06-.09-.2-.15-.43-.26Z" />
        </svg>
      )

    case 'google-business':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M4.2 4.5h15.6l1.2 4.2a2.75 2.75 0 0 1-2.64 3.5h-.16a2.73 2.73 0 0 1-2.1-.98 2.74 2.74 0 0 1-4.1 0 2.74 2.74 0 0 1-4.1 0 2.73 2.73 0 0 1-2.1.98h-.16A2.75 2.75 0 0 1 3 8.7l1.2-4.2ZM5 13.7V19.5h14v-5.8a4.2 4.2 0 0 1-2.85-1.12 4.24 4.24 0 0 1-4.15 1.12 4.24 4.24 0 0 1-4.15-1.12A4.2 4.2 0 0 1 5 13.7Zm7 1.55a2.25 2.25 0 1 0 0 4.5h.05c1.22 0 2.2-.88 2.2-2.1v-.4h-2.25v.95h1.2c-.12.56-.58.95-1.2.95a1.3 1.3 0 1 1 0-2.6c.35 0 .66.13.9.35l.68-.66A2.23 2.23 0 0 0 12 15.25Z" />
        </svg>
      )

    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.22-1.72-4.72-4.01-4.72-1.85 0-2.68 1.02-3.14 1.73V8.5H9.91c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1.01 1.85 2.49V19.5h3.31v-6.48Z" />
        </svg>
      )

    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M18.244 3H21.3l-6.67 7.62L22.5 21h-6.16l-4.82-6.31L5.99 21H2.93l7.13-8.15L2.5 3h6.32l4.36 5.76L18.244 3Zm-1.07 16.17h1.69L7.9 4.74H6.09l11.084 14.43Z" />
        </svg>
      )

    case 'mapa':
    case 'google-maps':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2.5A6.75 6.75 0 0 0 5.25 9.25c0 4.86 5.66 11.13 6.13 11.64a.84.84 0 0 0 1.24 0c.47-.51 6.13-6.78 6.13-11.64A6.75 6.75 0 0 0 12 2.5Zm0 9.25a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
        </svg>
      )

    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path
            d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"
            stroke="currentColor"
            strokeWidth="1.75"
          />
        </svg>
      )
  }
}
