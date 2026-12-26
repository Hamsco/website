import type { CollectionConfig } from 'payload'

import { autenticado, publicadoOAutenticado } from '../access'

export const Testimonios: CollectionConfig = {
  slug: 'testimonios',
  labels: {
    singular: 'Testimonio',
    plural: 'Testimonios',
  },
  admin: {
    useAsTitle: 'nombreCliente',
    defaultColumns: ['nombreCliente', 'ciudad', 'tipoComprador', 'calificacion', '_status'],
    group: 'Contenido',
  },
  versions: {
    drafts: true,
  },
  access: {
    read: publicadoOAutenticado,
    create: autenticado,
    update: autenticado,
    delete: autenticado,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'nombreCliente',
          label: 'Nombre del cliente',
          type: 'text',
          required: true,
        },
        {
          name: 'ciudad',
          label: 'Ciudad / Estado',
          type: 'text',
          required: true,
          admin: {
            placeholder: 'Monterrey, N.L.',
          },
        },
      ],
    },
    {
      name: 'comentario',
      label: 'Comentario del cliente',
      type: 'textarea',
      required: true,
    },
    {
      name: 'loteAdquirido',
      label: 'Lote adquirido',
      type: 'text',
      admin: {
        placeholder: 'Pallet Hogar y Cocina Costco',
      },
    },
    {
      name: 'foto',
      label: 'Foto real de entrega / unboxing (opcional)',
      type: 'upload',
      relationTo: 'multimedia',
      filterOptions: {
        mimeType: { contains: 'image' },
      },
    },
    {
      name: 'tipoComprador',
      label: 'Tipo de comprador',
      type: 'select',
      options: [
        { label: 'Revendedor / Mayorista', value: 'revendedor' },
        { label: 'Tienda física / Local', value: 'tienda' },
        { label: 'Comprador menudeo', value: 'menudeo' },
        { label: 'Cliente institucional', value: 'institucional' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'calificacion',
      label: 'Calificación (1-5)',
      type: 'number',
      required: true,
      defaultValue: 5,
      min: 1,
      max: 5,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
