import type { GlobalConfig } from 'payload'

import { autenticado, publico } from '../access'

export const ConfiguracionSitio: GlobalConfig = {
  slug: 'configuracion-sitio',
  label: 'Configuración del Sitio',
  admin: {
    group: 'Configuración',
  },
  access: {
    read: publico,
    update: autenticado,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'nombreMarca',
          label: 'Nombre comercial',
          type: 'text',
          required: true,
          defaultValue: 'HAMSCO® — Hamsco Store México',
        },
        {
          name: 'eslogan',
          label: 'Eslogan',
          type: 'text',
          defaultValue: 'Pallets, saldos y liquidaciones con origen transparente en todo México',
        },
      ],
    },
    {
      name: 'barraAviso',
      label: 'Barra superior de aviso',
      type: 'text',
      defaultValue: 'Nuevos pallets Costco, Amazon y Walmart cada semana · Envíos a todo México',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'logoClaro',
          label: 'Logotipo original a color (sobre blanco)',
          type: 'upload',
          relationTo: 'multimedia',
          admin: {
            description: 'Respetar proporción 22:6.5 (SVG o PNG de alta resolución).',
          },
        },
        {
          name: 'logoNegativo',
          label: 'Logotipo negativo blanco (sobre azul marino)',
          type: 'upload',
          relationTo: 'multimedia',
          admin: {
            description: 'Versión blanca exclusiva para footer y banners oscuros.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'numeroWhatsapp',
          label: 'WhatsApp (con lada, solo dígitos)',
          type: 'text',
          required: true,
          defaultValue: '5215500000000',
          admin: {
            description: 'Ejemplo México: 5218112345678 (sin + ni espacios).',
          },
        },
        {
          name: 'mensajeWhatsappDefault',
          label: 'Mensaje prellenado general de WhatsApp',
          type: 'text',
          defaultValue: 'Hola Hamsco, quiero cotizar pallets y lotes disponibles.',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'telefonoVisible',
          label: 'Teléfono visible',
          type: 'text',
          defaultValue: '+52 (55) 0000 0000',
        },
        {
          name: 'correo',
          label: 'Correo de contacto',
          type: 'email',
          defaultValue: 'ventas@hamsco.mx',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'direccionAlmacen',
          label: 'Dirección de almacén / piso de venta',
          type: 'text',
          defaultValue: 'Almacén y piso de venta México · Citas y recolección programada',
        },
        {
          name: 'horarioAtencion',
          label: 'Horario de atención',
          type: 'text',
          defaultValue: 'Lunes a viernes 9:00 – 18:30 h · Sábados 9:00 – 14:00 h',
        },
      ],
    },
    {
      name: 'redesSociales',
      label: 'Redes sociales',
      type: 'array',
      fields: [
        {
          name: 'plataforma',
          label: 'Plataforma',
          type: 'select',
          required: true,
          options: [
            { label: 'Facebook', value: 'facebook' },
            { label: 'Instagram', value: 'instagram' },
            { label: 'TikTok', value: 'tiktok' },
            { label: 'YouTube', value: 'youtube' },
          ],
        },
        {
          name: 'url',
          label: 'URL',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
}
