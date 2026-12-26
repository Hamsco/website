import type { CollectionConfig } from 'payload'

import { autenticado } from '../access'

export const Cotizaciones: CollectionConfig = {
  slug: 'cotizaciones',
  labels: {
    singular: 'Cotización',
    plural: 'Cotizaciones',
  },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'telefono', 'codigoPostal', 'modalidad', 'estado', 'createdAt'],
    group: 'Ventas',
  },
  access: {
    create: autenticado,
    read: autenticado,
    update: autenticado,
    delete: autenticado,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'nombre',
          label: 'Nombre completo',
          type: 'text',
          required: true,
        },
        {
          name: 'telefono',
          label: 'WhatsApp / Teléfono',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'correo',
          label: 'Correo electrónico',
          type: 'email',
        },
        {
          name: 'codigoPostal',
          label: 'Código postal de destino',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'lote',
          label: 'Lote de referencia',
          type: 'relationship',
          relationTo: 'lotes',
          maxDepth: 1,
        },
        {
          name: 'categoria',
          label: 'Categoría de interés',
          type: 'relationship',
          relationTo: 'categorias',
          maxDepth: 1,
        },
      ],
    },
    {
      name: 'notas',
      label: 'Comentarios adicionales',
      type: 'textarea',
    },
    {
      name: 'aceptoPrivacidad',
      label: 'Aceptó Política de Privacidad',
      type: 'checkbox',
      required: true,
    },
    {
      name: 'estado',
      label: 'Estado comercial',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'nueva',
      options: [
        { label: 'Nueva', value: 'nueva' },
        { label: 'Contactada por WhatsApp', value: 'contactada' },
        { label: 'Cotización enviada', value: 'cotizada' },
        { label: 'Cerrada', value: 'cerrada' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'modalidad',
      label: 'Modalidad',
      type: 'select',
      options: [
        { label: 'Mayoreo (Pallets)', value: 'mayoreo' },
        { label: 'Menudeo (Cajas/Piezas)', value: 'menudeo' },
        { label: 'Institucional / Empresas', value: 'institucional' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'rangoPresupuesto',
      label: 'Presupuesto aproximado',
      type: 'select',
      options: [
        { label: 'Menos de $10,000 MXN', value: 'menos-10k' },
        { label: '$10,000 – $25,000 MXN', value: '10k-25k' },
        { label: '$25,000 – $60,000 MXN', value: '25k-60k' },
        { label: 'Más de $60,000 MXN', value: 'mas-60k' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
