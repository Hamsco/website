'use client'

import { Search, SlidersHorizontal } from 'lucide-react'
import React, { useMemo, useState } from 'react'

import type { CategoryItem, LotItem } from '@/lib/fallback-data'
import type { CatalogOptionItem } from '@/lib/format'
import { LotCard } from './LotCard'

interface CatalogExplorerProps {
  lots: LotItem[]
  categories: CategoryItem[]
  origins: CatalogOptionItem[]
  modalities: CatalogOptionItem[]
  whatsappNumber: string
  initialOrigin?: string
  initialModality?: string
  initialCategory?: string
}

export function CatalogExplorer({
  lots,
  categories,
  origins,
  modalities,
  whatsappNumber,
  initialOrigin = 'todos',
  initialModality = 'todos',
  initialCategory = 'todos',
}: CatalogExplorerProps) {
  const [origin, setOrigin] = useState<string>(initialOrigin)
  const [modality, setModality] = useState<string>(initialModality)
  const [category, setCategory] = useState<string>(initialCategory)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return lots.filter((lot) => {
      if (origin !== 'todos' && lot.origin.slug !== origin) return false
      if (modality !== 'todos' && lot.modality.slug !== modality) return false
      if (category !== 'todos' && lot.category.slug !== category) return false
      if (q) {
        const haystack = `${lot.title} ${lot.shortDescription} ${lot.sku ?? ''} ${lot.category.name} ${lot.origin.label}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [lots, origin, modality, category, query])

  const hasFilters =
    origin !== 'todos' || modality !== 'todos' || category !== 'todos' || query.trim() !== ''

  return (
    <div className="space-y-8">
      <div className="hamsco-card p-5 bg-[var(--hamsco-surface-warm)]">
        <div className="flex items-center gap-2 mb-4 text-sm font-display text-[var(--hamsco-ink-strong)]">
          <SlidersHorizontal className="w-4 h-4 text-[var(--hamsco-amber-deep)]" />
          <span>Filtrar inventario disponible</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="catalog-search" className="block text-xs font-semibold text-[var(--hamsco-ink-muted)] mb-1">
              Buscar lote o SKU
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--hamsco-ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="catalog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej. cocina, Costco, HAM..."
                className="hamsco-input !pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="catalog-origin" className="block text-xs font-semibold text-[var(--hamsco-ink-muted)] mb-1">
              Origen del lote
            </label>
            <select
              id="catalog-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="hamsco-input"
            >
              <option value="todos">Todos los orígenes</option>
              {origins.map((opt) => (
                <option key={opt.slug} value={opt.slug}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="catalog-modality" className="block text-xs font-semibold text-[var(--hamsco-ink-muted)] mb-1">
              Modalidad
            </label>
            <select
              id="catalog-modality"
              value={modality}
              onChange={(e) => setModality(e.target.value)}
              className="hamsco-input"
            >
              <option value="todos">Todas las modalidades</option>
              {modalities.map((opt) => (
                <option key={opt.slug} value={opt.slug}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="catalog-category" className="block text-xs font-semibold text-[var(--hamsco-ink-muted)] mb-1">
              Categoría
            </label>
            <select
              id="catalog-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="hamsco-input"
            >
              <option value="todos">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--hamsco-ink-muted)]">
          <span className="tabular-nums">
            Mostrando <strong className="text-[var(--hamsco-ink-strong)]">{filtered.length}</strong> de{' '}
            {lots.length} lotes
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setOrigin('todos')
                setModality('todos')
                setCategory('todos')
                setQuery('')
              }}
              className="hamsco-link text-xs"
            >
              Limpiar filtros
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((lot) => (
            <LotCard key={lot.id} lot={lot} whatsappNumber={whatsappNumber} />
          ))}
        </div>
      ) : (
        <div className="hamsco-card p-10 text-center bg-[var(--hamsco-surface-warm)]">
          <h3 className="text-xl mb-2">No encontramos lotes con esos filtros</h3>
          <p className="text-sm text-[var(--hamsco-ink-muted)] max-w-md mx-auto mb-5">
            Nuestro inventario cambia cada semana. Prueba limpiando los filtros o escríbenos por WhatsApp con tu categoría y presupuesto.
          </p>
          <button
            type="button"
            onClick={() => {
              setOrigin('todos')
              setModality('todos')
              setCategory('todos')
              setQuery('')
            }}
            className="hamsco-btn-primary text-sm"
          >
            Ver todos los lotes
          </button>
        </div>
      )}
    </div>
  )
}
