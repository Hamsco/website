import type { Block, CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { autenticado, publicadoOAutenticado } from '../access'

const BloqueContenido: Block = {
  slug: 'contenido',
  labels: {
    singular: 'Contenido enriquecido',
    plural: 'Contenidos enriquecidos',
  },
  fields: [
    {
      name: 'cuerpo',
      label: 'Texto',
      type: 'richText',
      required: true,
    },
  ],
}

const BloqueMetricas: Block = {
  slug: 'metricas',
  labels: {
    singular: 'Cifras destacadas',
    plural: 'Cifras destacadas',
  },
  fields: [
    {
      name: 'elementos',
      label: 'Métricas',
      type: 'array',
      maxRows: 4,
      fields: [
        {
          name: 'valor',
          label: 'Cifra',
          type: 'text',
          required: true,
        },
        {
          name: 'etiqueta',
          label: 'Descripción',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
}

const BloquePilares: Block = {
  slug: 'pilares',
  labels: {
    singular: 'Pilares de marca',
    plural: 'Pilares de marca',
  },
  fields: [
    {
      name: 'encabezado',
      label: 'Encabezado',
      type: 'text',
    },
    {
      name: 'elementos',
      label: 'Pilares',
      type: 'array',
      maxRows: 4,
      fields: [
        {
          name: 'titulo',
          label: 'Título',
          type: 'text',
          required: true,
        },
        {
          name: 'descripcion',
          label: 'Descripción',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
}

const BloquePasos: Block = {
  slug: 'pasos',
  labels: {
    singular: 'Pasos / Proceso',
    plural: 'Pasos / Procesos',
  },
  fields: [
    {
      name: 'encabezado',
      label: 'Encabezado',
      type: 'text',
    },
    {
      name: 'elementos',
      label: 'Pasos',
      type: 'array',
      maxRows: 5,
      fields: [
        {
          name: 'numero',
          label: 'Número',
          type: 'text',
          admin: {
            placeholder: '01',
          },
        },
        {
          name: 'titulo',
          label: 'Título del paso',
          type: 'text',
          required: true,
        },
        {
          name: 'descripcion',
          label: 'Descripción',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
}

const BloqueLlamadoAccion: Block = {
  slug: 'llamadoAccion',
  labels: {
    singular: 'Banner de llamado a la acción',
    plural: 'Banners de llamado a la acción',
  },
  fields: [
    {
      name: 'encabezado',
      label: 'Título',
      type: 'text',
      required: true,
    },
    {
      name: 'descripcion',
      label: 'Descripción',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'botonTexto',
          label: 'Texto del botón',
          type: 'text',
        },
        {
          name: 'botonUrl',
          label: 'Enlace del botón',
          type: 'text',
          admin: {
            placeholder: '/cotizar o https://wa.me/...',
          },
        },
      ],
    },
    {
      name: 'tema',
      label: 'Tema visual',
      type: 'select',
      defaultValue: 'marino',
      options: [
        { label: 'Azul marino corporativo', value: 'marino' },
        { label: 'Claro / Cálido', value: 'claro' },
      ],
    },
  ],
}

const BloqueFormulario: Block = {
  slug: 'formulario',
  labels: {
    singular: 'Formulario dinámico',
    plural: 'Formularios dinámicos',
  },
  fields: [
    {
      name: 'encabezado',
      label: 'Encabezado',
      type: 'text',
    },
    {
      name: 'introduccion',
      label: 'Introducción',
      type: 'textarea',
    },
    {
      name: 'formulario',
      label: 'Formulario',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
    },
  ],
}

export const Paginas: CollectionConfig = {
  slug: 'paginas',
  labels: {
    singular: 'Página',
    plural: 'Páginas',
  },
  admin: {
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'slug', 'tipo', 'mostrarEnMenu', 'mostrarEnPie', '_status', 'updatedAt'],
    group: 'Contenido',
    description:
      'Administra portada (slug: "inicio"), páginas informativas y documentos legales (tipo: "legal").',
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
      name: 'titulo',
      label: 'Título',
      type: 'text',
      required: true,
    },
    {
      name: 'resumen',
      label: 'Resumen breve',
      type: 'textarea',
    },
    {
      name: 'portada',
      label: 'Encabezado / Portada (opcional)',
      type: 'group',
      fields: [
        {
          name: 'etiqueta',
          label: 'Etiqueta superior',
          type: 'text',
        },
        {
          name: 'encabezado',
          label: 'Título H1',
          type: 'text',
        },
        {
          name: 'subtitulo',
          label: 'Subtítulo',
          type: 'textarea',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'botonPrimarioTexto',
              label: 'Botón primario (texto)',
              type: 'text',
            },
            {
              name: 'botonPrimarioUrl',
              label: 'Botón primario (URL)',
              type: 'text',
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'botonSecundarioTexto',
              label: 'Botón secundario (texto)',
              type: 'text',
            },
            {
              name: 'botonSecundarioUrl',
              label: 'Botón secundario (URL)',
              type: 'text',
            },
          ],
        },
        {
          name: 'imagen',
          label: 'Imagen destacada',
          type: 'upload',
          relationTo: 'multimedia',
          filterOptions: {
            mimeType: { contains: 'image' },
          },
        },
      ],
    },
    {
      name: 'bloques',
      label: 'Bloques de contenido',
      type: 'blocks',
      blocks: [
        BloqueContenido,
        BloqueMetricas,
        BloquePilares,
        BloquePasos,
        BloqueLlamadoAccion,
        BloqueFormulario,
      ],
    },
    slugField({ useAsSlug: 'titulo' }),
    {
      name: 'tipo',
      label: 'Tipo de página',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'general',
      options: [
        { label: 'Página general / Inicio', value: 'general' },
        { label: 'Documento legal', value: 'legal' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'mostrarEnMenu',
      label: 'Mostrar en menú superior',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'mostrarEnPie',
      label: 'Mostrar en pie de página',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'orden',
      label: 'Orden en navegación',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
