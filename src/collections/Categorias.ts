import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { autenticado, publico } from '../access'

export const Categorias: CollectionConfig = {
  slug: 'categorias',
  labels: {
    singular: 'Categoría',
    plural: 'Categorías',
  },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'slug', 'parent', 'orden'],
    group: 'Catálogo',
  },
  access: {
    read: publico,
    create: autenticado,
    update: autenticado,
    delete: autenticado,
  },
  fields: [
    {
      name: 'nombre',
      label: 'Nombre',
      type: 'text',
      required: true,
    },
    {
      name: 'descripcion',
      label: 'Descripción corta',
      type: 'textarea',
    },
    slugField({ useAsSlug: 'nombre' }),
    {
      name: 'orden',
      label: 'Orden de visualización',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
