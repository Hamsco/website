import type { Block, CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { autenticado, publicadoOAutenticado } from '../access'

const PortadaDestacadoBlock: Block = {
  slug: 'destacado',
  labels: {
    singular: 'Punto destacado',
    plural: 'Puntos destacados',
  },
  fields: [
    {
      name: 'texto',
      label: 'Texto',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'Ej. Factura CFDI disponible',
      },
    },
  ],
}

const PortadaAccesoBlock: Block = {
  slug: 'accesoRapido',
  labels: {
    singular: 'Acceso rápido',
    plural: 'Accesos rápidos',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'etiqueta',
          label: 'Texto del enlace',
          type: 'text',
          required: true,
          admin: {
            placeholder: 'Ej. Mayoreo · Pallets',
          },
        },
        {
          name: 'url',
          label: 'URL',
          type: 'text',
          required: true,
          admin: {
            placeholder: '/catalogo?modalidad=mayoreo',
          },
        },
      ],
    },
  ],
}

const PortadaIndicadorScrollBlock: Block = {
  slug: 'indicadorScroll',
  labels: {
    singular: 'Indicador de scroll',
    plural: 'Indicadores de scroll',
  },
  fields: [
    {
      name: 'texto',
      label: 'Texto del botón',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'Ej. Desliza para explorar',
      },
    },
  ],
}

const PortadaPieImagenBlock: Block = {
  slug: 'pieImagen',
  labels: {
    singular: 'Pie de imagen',
    plural: 'Pies de imagen',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'textoIzquierda',
          label: 'Texto izquierdo',
          type: 'text',
          required: true,
        },
        {
          name: 'textoDerecha',
          label: 'Texto derecho (opcional)',
          type: 'text',
        },
      ],
    },
  ],
}

const SeccionPortada: Block = {
  slug: 'portada',
  labels: {
    singular: 'Portada / Hero',
    plural: 'Portadas / Heroes',
  },
  fields: [
    {
      name: 'etiqueta',
      label: 'Etiqueta superior',
      type: 'text',
      admin: {
        placeholder: 'Ej. Liquidaciones directas Costco · Amazon · Walmart',
      },
    },
    {
      name: 'encabezado',
      label: 'Título principal (H1)',
      type: 'text',
      required: true,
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
          admin: {
            placeholder: '/cotizar o whatsapp',
          },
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
          admin: {
            placeholder: '/catalogo',
          },
        },
      ],
    },
    {
      name: 'mensajeWhatsapp',
      label: 'Mensaje prellenado de WhatsApp (opcional)',
      type: 'text',
      admin: {
        placeholder: 'Ej. Hola Hamsco, quiero cotizar un pallet de hogar...',
        description:
          'Se usa cuando alguno de los botones apunta a "whatsapp". Si queda vacío, se usa el mensaje global.',
      },
    },
    {
      name: 'imagen',
      label: 'Imagen destacada (opcional)',
      type: 'upload',
      relationTo: 'multimedia',
      filterOptions: {
        mimeType: { contains: 'image' },
      },
    },
    {
      name: 'elementosPortada',
      label: 'Elementos adicionales de portada',
      type: 'blocks',
      labels: {
        singular: 'Elemento de portada',
        plural: 'Elementos de portada',
      },
      admin: {
        initCollapsed: true,
        description:
          'Agrega y reordena bloques opcionales de portada (puntos destacados, accesos rápidos, indicador de scroll o pie de imagen). Si queda vacío, no se muestra texto adicional.',
      },
      blocks: [
        PortadaDestacadoBlock,
        PortadaAccesoBlock,
        PortadaIndicadorScrollBlock,
        PortadaPieImagenBlock,
      ],
    },
  ],
}

const SeccionContenido: Block = {
  slug: 'contenido',
  labels: {
    singular: 'Texto enriquecido',
    plural: 'Textos enriquecidos',
  },
  fields: [
    {
      name: 'encabezado',
      label: 'Título de sección (opcional)',
      type: 'text',
    },
    {
      name: 'estilo',
      label: 'Estilo visual',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Editorial estándar', value: 'normal' },
        { label: 'Nota operativa destacada', value: 'aviso' },
      ],
    },
    {
      name: 'cuerpo',
      label: 'Contenido',
      type: 'richText',
      required: true,
    },
  ],
}

const SeccionMetricas: Block = {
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

const SeccionPilares: Block = {
  slug: 'pilares',
  labels: {
    singular: 'Pilares / Tarjetas',
    plural: 'Pilares / Tarjetas',
  },
  fields: [
    {
      name: 'etiqueta',
      label: 'Etiqueta superior',
      type: 'text',
    },
    {
      name: 'encabezado',
      label: 'Título de sección',
      type: 'text',
    },
    {
      name: 'subtitulo',
      label: 'Subtítulo (opcional)',
      type: 'textarea',
    },
    {
      name: 'elementos',
      label: 'Pilares o tarjetas',
      type: 'array',
      maxRows: 6,
      fields: [
        {
          name: 'etiqueta',
          label: 'Etiqueta superior (opcional)',
          type: 'text',
        },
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
        {
          type: 'row',
          fields: [
            {
              name: 'enlaceTexto',
              label: 'Texto de enlace (opcional)',
              type: 'text',
            },
            {
              name: 'enlaceUrl',
              label: 'URL de enlace (opcional)',
              type: 'text',
              admin: {
                placeholder: '/servicios/pallets-mayoreo o whatsapp',
              },
            },
          ],
        },
      ],
    },
  ],
}

const SeccionPasos: Block = {
  slug: 'pasos',
  labels: {
    singular: 'Pasos / Proceso',
    plural: 'Pasos / Procesos',
  },
  fields: [
    {
      name: 'etiqueta',
      label: 'Etiqueta superior',
      type: 'text',
    },
    {
      name: 'encabezado',
      label: 'Título de sección',
      type: 'text',
    },
    {
      name: 'subtitulo',
      label: 'Subtítulo (opcional)',
      type: 'textarea',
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

const SeccionLotesDestacados: Block = {
  slug: 'lotesDestacados',
  labels: {
    singular: 'Vitrina de lotes',
    plural: 'Vitrinas de lotes',
  },
  fields: [
    {
      name: 'etiqueta',
      label: 'Etiqueta superior',
      type: 'text',
      defaultValue: 'Inventario destacado',
    },
    {
      name: 'encabezado',
      label: 'Título de sección',
      type: 'text',
      required: true,
      defaultValue: 'Pallets, cajas y lotes disponibles esta semana',
    },
    {
      name: 'subtitulo',
      label: 'Subtítulo (opcional)',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'soloDestacados',
          label: 'Mostrar solo lotes destacados',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'limite',
          label: 'Cantidad máxima a mostrar',
          type: 'number',
          defaultValue: 6,
          min: 1,
          max: 12,
        },
      ],
    },
  ],
}

const SeccionTestimonios: Block = {
  slug: 'testimonios',
  labels: {
    singular: 'Testimonios',
    plural: 'Testimonios',
  },
  fields: [
    {
      name: 'etiqueta',
      label: 'Etiqueta superior',
      type: 'text',
      defaultValue: 'Prueba social real',
    },
    {
      name: 'encabezado',
      label: 'Título de sección',
      type: 'text',
      required: true,
      defaultValue: 'Clientes y revendedores en todo México confían en Hamsco',
    },
    {
      name: 'limite',
      label: 'Cantidad máxima a mostrar',
      type: 'number',
      defaultValue: 3,
      min: 1,
      max: 9,
    },
  ],
}

const SeccionPreguntasFrecuentes: Block = {
  slug: 'preguntasFrecuentes',
  labels: {
    singular: 'Preguntas frecuentes (FAQ)',
    plural: 'Preguntas frecuentes (FAQ)',
  },
  fields: [
    {
      name: 'etiqueta',
      label: 'Etiqueta superior',
      type: 'text',
      defaultValue: 'Dudas frecuentes',
    },
    {
      name: 'encabezado',
      label: 'Título de sección',
      type: 'text',
      required: true,
      defaultValue: 'Resolvemos tus preguntas antes de invertir',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'tema',
          label: 'Filtrar por tema',
          type: 'select',
          defaultValue: 'todos',
          options: [
            { label: 'Todos los temas', value: 'todos' },
            { label: 'Compras y lotes', value: 'compras' },
            { label: 'Envíos y logística', value: 'envios' },
            { label: 'Pagos y facturación', value: 'pagos' },
            { label: 'Garantía y posventa', value: 'garantia' },
          ],
        },
        {
          name: 'limite',
          label: 'Cantidad máxima',
          type: 'number',
          defaultValue: 6,
          min: 1,
          max: 20,
        },
      ],
    },
    {
      name: 'elementosPersonalizados',
      label: 'Preguntas específicas de esta página (opcional)',
      type: 'array',
      maxRows: 10,
      admin: {
        description:
          'Si agregas preguntas aquí, se mostrarán en lugar de consultar las preguntas globales.',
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
      ],
    },
  ],
}

const SeccionLlamadoAccion: Block = {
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
            placeholder: '/cotizar o whatsapp',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'botonSecundarioTexto',
          label: 'Botón secundario (texto, opcional)',
          type: 'text',
        },
        {
          name: 'botonSecundarioUrl',
          label: 'Botón secundario (URL, opcional)',
          type: 'text',
          admin: {
            placeholder: '/catalogo o whatsapp',
          },
        },
      ],
    },
    {
      name: 'mensajeWhatsapp',
      label: 'Mensaje prellenado de WhatsApp (opcional)',
      type: 'text',
      admin: {
        placeholder: 'Ej. Hola Hamsco, quiero cotizar pallet...',
      },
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

const SeccionFormulario: Block = {
  slug: 'formulario',
  labels: {
    singular: 'Formulario dinámico',
    plural: 'Formularios dinámicos',
  },
  fields: [
    {
      name: 'etiqueta',
      label: 'Etiqueta superior',
      type: 'text',
    },
    {
      name: 'encabezado',
      label: 'Título de sección',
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
      'Construye páginas (Inicio, Nosotros, Servicios, Contacto y Legal) arrastrando secciones.',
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
      label: 'Resumen breve (SEO y búsqueda)',
      type: 'textarea',
    },
    {
      name: 'secciones',
      label: 'Secciones de la página',
      type: 'blocks',
      labels: {
        singular: 'Sección',
        plural: 'Secciones',
      },
      admin: {
        initCollapsed: true,
        description:
          'Agrega, reordena y edita libremente las secciones que componen el contenido de la página.',
      },
      blocks: [
        SeccionPortada,
        SeccionContenido,
        SeccionMetricas,
        SeccionPilares,
        SeccionPasos,
        SeccionLotesDestacados,
        SeccionTestimonios,
        SeccionPreguntasFrecuentes,
        SeccionLlamadoAccion,
        SeccionFormulario,
      ],
    },
    slugField({ useAsSlug: 'titulo' }),
    {
      name: 'tipo',
      label: 'Tipo de página',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'inicio',
      options: [
        { label: 'Inicio', value: 'inicio' },
        { label: 'Nosotros', value: 'nosotros' },
        { label: 'Servicios', value: 'servicios' },
        { label: 'Contacto', value: 'contacto' },
        { label: 'Legal', value: 'legal' },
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
