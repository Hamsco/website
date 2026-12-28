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
          defaultValue: 'ventas@hamsco.com.mx',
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
      name: 'gtagId',
      label: 'Google Tag / Analytics (gtag ID)',
      type: 'text',
      defaultValue: '',
      admin: {
        placeholder: 'G-XXXXXXXXXX',
        description:
          'ID de medición de Google Analytics / Google Ads / Tag Manager (ej. G-XXXXXXXXXX, AW-XXXXXXXXX o GTM-XXXXXXX). Se carga mediante c15t solo con consentimiento del usuario.',
      },
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === 'string' ? value.trim() : value),
        ],
      },
      validate: (value: unknown) => {
        if (value === null || value === undefined || value === '') return true
        if (typeof value !== 'string') return 'Ingresa un ID de Google Tag válido.'
        const trimmed = value.trim()
        if (!trimmed) return true
        return /^(G|AW|DC|GT|GTM)-[A-Z0-9]+$/i.test(trimmed)
          ? true
          : 'Formato inválido. Usa un ID como G-XXXXXXXXXX, AW-XXXXXXXXX o GTM-XXXXXXX.'
      },
    },
    {
      name: 'redesSociales',
      label: 'Redes sociales y ubicaciones',
      type: 'array',
      labels: {
        singular: 'Red social / enlace',
        plural: 'Redes sociales y enlaces',
      },
      admin: {
        description:
          'Añade, reordena o elimina redes sociales, Google My Business, Maps u otros enlaces visibles en el sitio.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'plataforma',
              label: 'Plataforma',
              type: 'select',
              required: true,
              options: [
                { label: 'Instagram', value: 'instagram' },
                { label: 'Facebook', value: 'facebook' },
                { label: 'TikTok', value: 'tiktok' },
                { label: 'Google My Business', value: 'google-business' },
                { label: 'Maps', value: 'google-maps' },
                { label: 'YouTube', value: 'youtube' },
                { label: 'WhatsApp', value: 'whatsapp' },
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'X (Twitter)', value: 'x' },
                { label: 'Otra red / enlace', value: 'otra' },
              ],
            },
            {
              name: 'etiqueta',
              label: 'Nombre visible (opcional)',
              type: 'text',
              admin: {
                description:
                  'Si se deja vacío se usa el nombre de la plataforma seleccionada.',
              },
            },
          ],
        },
        {
          name: 'url',
          label: 'URL',
          type: 'text',
          required: true,
          hooks: {
            beforeValidate: [
              ({ value }) => (typeof value === 'string' ? value.trim() : value),
            ],
          },
          validate: (value: unknown) => {
            if (typeof value !== 'string' || !value.trim()) {
              return 'Ingresa una URL válida.'
            }
            try {
              const parsed = new URL(value.trim())
              return parsed.protocol === 'https:' || parsed.protocol === 'http:'
                ? true
                : 'La URL debe comenzar con https:// o http://.'
            } catch {
              return 'Ingresa una URL válida (ej. https://www.instagram.com/hamscostore/).'
            }
          },
        },
      ],
    },
  ],
}
