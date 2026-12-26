import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { autenticado, publico } from '../access'

export const Origenes: CollectionConfig = {
  slug: 'origenes',
  labels: {
    singular: 'Origen',
    plural: 'Orígenes',
  },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'slug', 'activo', 'orden'],
    group: 'Catálogo',
    description: 'Tiendas y cadenas proveedoras de mercancía (Costco, Amazon, Walmart, Mixto, etc.).',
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
      label: 'Nombre del origen',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'Ej. Costco, Amazon, Walmart',
      },
    },
    {
      name: 'descripcion',
      label: 'Descripción breve',
      type: 'textarea',
    },
    slugField({ useAsSlug: 'nombre' }),
    {
      name: 'activo',
      label: 'Activo',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Desmarca para ocultar en nuevos lotes sin afectar registros históricos.',
      },
    },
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
