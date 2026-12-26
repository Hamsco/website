import type { CollectionConfig } from 'payload'

import { autenticado, publico } from '../access'

export const PreguntasFrecuentes: CollectionConfig = {
  slug: 'preguntas-frecuentes',
  labels: {
    singular: 'Pregunta frecuente',
    plural: 'Preguntas frecuentes',
  },
  admin: {
    useAsTitle: 'pregunta',
    defaultColumns: ['pregunta', 'tema', 'orden'],
    group: 'Contenido',
  },
  access: {
    read: publico,
    create: autenticado,
    update: autenticado,
    delete: autenticado,
  },
  fields: [
    {
      name: 'pregunta',
      label: 'Pregunta',
      type: 'text',
      required: true,
    },
    {
      name: 'respuesta',
      label: 'Respuesta',
      type: 'textarea',
      required: true,
    },
    {
      name: 'tema',
      label: 'Tema',
      type: 'select',
      options: [
        { label: 'Compras y lotes', value: 'compras' },
        { label: 'Envíos y logística', value: 'envios' },
        { label: 'Pagos y facturación', value: 'pagos' },
        { label: 'Garantía y posventa', value: 'garantia' },
      ],
      admin: {
        position: 'sidebar',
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
