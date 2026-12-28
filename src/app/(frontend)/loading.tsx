import React from 'react'

import { HamscoLoader } from '@/components/HamscoLoader'

export default function FrontendLoading() {
  return (
    <HamscoLoader
      variant="route"
      label="Cargando contenido…"
      sublabel="Hamsco Store México"
    />
  )
}
