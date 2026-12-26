import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CollectionConfig } from 'payload'

import { autenticado, publico } from '../access'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Multimedia: CollectionConfig = {
  slug: 'multimedia',
  labels: {
    singular: 'Archivo multimedia',
    plural: 'Multimedia',
  },
  admin: {
    group: 'Contenido',
    description: 'Fotos reales de tarimas emplayadas, almacén, logotipos y portadas.',
  },
  access: {
    read: publico,
    create: autenticado,
    update: autenticado,
    delete: autenticado,
  },
  upload: {
    staticDir: path.resolve(dirname, '../../media'),
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    crop: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 480,
        height: 360,
        position: 'centre',
      },
      {
        name: 'card',
        width: 800,
        height: 600,
        position: 'centre',
      },
      {
        name: 'hero',
        width: 1600,
        height: undefined,
        position: 'centre',
      },
    ],
  },
  fields: [
    {
      name: 'textoAlt',
      label: 'Texto alternativo (SEO)',
      type: 'text',
      required: true,
      admin: {
        description: 'Ej. "Pallet de liquidación de hogar y cocina en Hamsco Store México"',
      },
    },
    {
      name: 'pieDeFoto',
      label: 'Pie de foto',
      type: 'text',
    },
  ],
}
