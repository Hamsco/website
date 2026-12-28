import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { importExportPlugin } from '@payloadcms/plugin-import-export'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { searchPlugin } from '@payloadcms/plugin-search'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { en } from '@payloadcms/translations/languages/en'
import { es } from '@payloadcms/translations/languages/es'
import { mediaPreview } from '@seshuk/payload-plugin-media-preview'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Categorias } from './collections/Categorias'
import { Cotizaciones } from './collections/Cotizaciones'
import { Lotes } from './collections/Lotes'
import { Multimedia } from './collections/Multimedia'
import { Origenes } from './collections/Origenes'
import { Paginas } from './collections/Paginas'
import { PreguntasFrecuentes } from './collections/PreguntasFrecuentes'
import { Testimonios } from './collections/Testimonios'
import { Usuarios } from './collections/Usuarios'
import { ConfiguracionSitio } from './globals/ConfiguracionSitio'
import {
  buildR2PublicFileUrl,
  getAllowedOrigins,
  getDatabaseUri,
  getR2Config,
  getSiteUrl,
} from './lib/env'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const siteUrl = getSiteUrl()
const allowedOrigins = getAllowedOrigins()
const databaseUri = getDatabaseUri()
const r2Config = getR2Config()

export default buildConfig({
  cors: allowedOrigins,
  csrf: allowedOrigins,
  admin: {
    user: Usuarios.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' | Hamsco CMS',
    },
  },
  i18n: {
    fallbackLanguage: 'es',
    supportedLanguages: { es, en },
  },
  collections: [
    Lotes,
    Origenes,
    Categorias,
    Multimedia,
    Cotizaciones,
    Testimonios,
    PreguntasFrecuentes,
    Paginas,
    Usuarios,
  ],
  globals: [ConfiguracionSitio],
  plugins: [
    formBuilderPlugin({
      defaultToEmail: 'ventas@hamsco.com.mx',
      fields: {
        text: true,
        textarea: true,
        select: true,
        email: true,
        state: true,
        country: true,
        checkbox: true,
        number: true,
        message: true,
        date: true,
        payment: false,
      },
      redirectRelationships: ['lotes', 'paginas'],
      formOverrides: {
        labels: {
          singular: 'Formulario',
          plural: 'Formularios',
        },
        admin: {
          group: 'Formularios',
        },
      },
      formSubmissionOverrides: {
        labels: {
          singular: 'Envío de formulario',
          plural: 'Envíos de formularios',
        },
        admin: {
          group: 'Formularios',
        },
      },
    }),
    importExportPlugin({
      collections: [
        {
          slug: 'lotes',
          export: { disableJobsQueue: true },
          import: { disableJobsQueue: true },
        },
        {
          slug: 'origenes',
          export: { disableJobsQueue: true },
          import: { disableJobsQueue: true },
        },
        {
          slug: 'categorias',
          export: { disableJobsQueue: true },
          import: { disableJobsQueue: true },
        },
        {
          slug: 'paginas',
          export: { disableJobsQueue: true },
          import: { disableJobsQueue: true },
        },
        {
          slug: 'preguntas-frecuentes',
          export: { disableJobsQueue: true },
          import: { disableJobsQueue: true },
        },
        {
          slug: 'testimonios',
          export: { disableJobsQueue: true },
          import: { disableJobsQueue: true },
        },
        {
          slug: 'cotizaciones',
          export: { disableJobsQueue: true },
          import: false,
        },
      ],
    }),
    mcpPlugin({
      collections: {
        lotes: {
          enabled: true,
          description: 'Catálogo de pallets, lotes, saldos y liquidaciones de Hamsco Store México.',
        },
        origenes: {
          enabled: true,
          description: 'Tiendas y cadenas proveedoras de mercancía (Costco, Amazon, Walmart, Mixto).',
        },
        categorias: {
          enabled: true,
          description: 'Categorías jerárquicas de lotes y pallets.',
        },
        paginas: {
          enabled: true,
          description: 'Páginas del sitio: portada (inicio), landings informativas y documentos legales.',
        },
        'preguntas-frecuentes': {
          enabled: true,
          description: 'Preguntas frecuentes publicadas en el sitio.',
        },
        testimonios: {
          enabled: true,
          description: 'Testimonios y prueba social de clientes.',
        },
        cotizaciones: {
          enabled: { find: true, update: true },
          description: 'Solicitudes de cotización enviadas desde el sitio web.',
        },
      },
      globals: {
        'configuracion-sitio': {
          enabled: { find: true, update: true },
          description: 'Configuración global del sitio (WhatsApp, teléfonos, dirección, redes).',
        },
      },
    }),
    mediaPreview({
      collections: {
        multimedia: true,
      },
    }),
    nestedDocsPlugin({
      collections: ['categorias'],
      generateLabel: (_, doc) => String(doc?.nombre ?? ''),
      generateURL: (docs) =>
        docs.reduce((url, doc) => `${url}/${String(doc?.slug ?? '')}`, '/catalogo'),
    }),
    redirectsPlugin({
      collections: ['lotes', 'categorias', 'paginas'],
      redirectTypes: ['301', '302'],
      overrides: {
        labels: {
          singular: 'Redirección',
          plural: 'Redirecciones',
        },
        admin: {
          group: 'SEO y Navegación',
        },
        access: {
          read: () => true,
        },
      },
    }),
    searchPlugin({
      collections: ['lotes', 'categorias', 'paginas', 'preguntas-frecuentes'],
      defaultPriorities: {
        lotes: 20,
        categorias: 15,
        paginas: 12,
        'preguntas-frecuentes': 10,
      },
      beforeSync: async ({ originalDoc, searchDoc, collectionSlug, payload }) => {
        const title =
          collectionSlug === 'categorias'
            ? String(originalDoc.nombre ?? searchDoc.title ?? '')
            : collectionSlug === 'preguntas-frecuentes'
              ? String(originalDoc.pregunta ?? searchDoc.title ?? '')
              : String(originalDoc.titulo ?? searchDoc.title ?? '')

        const resumen =
          collectionSlug === 'preguntas-frecuentes'
            ? String(originalDoc.respuesta ?? '')
            : collectionSlug === 'categorias'
              ? String(originalDoc.descripcion ?? '')
              : String(originalDoc.resumen ?? '')

        let origenNombre = ''
        if (collectionSlug === 'lotes' && originalDoc.origen) {
          if (typeof originalDoc.origen === 'object' && 'nombre' in originalDoc.origen) {
            origenNombre = String((originalDoc.origen as { nombre?: string }).nombre ?? '')
          } else if (
            typeof originalDoc.origen === 'number' ||
            typeof originalDoc.origen === 'string'
          ) {
            try {
              const origen = await payload.findByID({
                collection: 'origenes',
                id: originalDoc.origen,
              })
              origenNombre = String(origen?.nombre ?? '')
            } catch {
              origenNombre = ''
            }
          }
        }

        return {
          ...searchDoc,
          title,
          slug: typeof originalDoc.slug === 'string' ? originalDoc.slug : '',
          resumen,
          origen: origenNombre,
        }
      },
      searchOverrides: {
        labels: {
          singular: 'Índice de búsqueda',
          plural: 'Índice de búsqueda',
        },
        admin: {
          group: 'SEO y Navegación',
        },
        fields: ({ defaultFields }) => [
          ...defaultFields,
          {
            name: 'slug',
            type: 'text',
            admin: { readOnly: true },
          },
          {
            name: 'resumen',
            type: 'textarea',
            admin: { readOnly: true },
          },
          {
            name: 'origen',
            type: 'text',
            admin: { readOnly: true },
          },
        ],
      },
    }),
    seoPlugin({
      collections: ['lotes', 'paginas'],
      uploadsCollection: 'multimedia',
      tabbedUI: true,
      generateTitle: ({ doc }) => {
        const titulo = (doc as { titulo?: string })?.titulo
        return titulo ? `${titulo} | HAMSCO® México` : 'HAMSCO® — Hamsco Store México'
      },
      generateDescription: ({ doc }) => {
        const d = doc as {
          resumen?: string
          secciones?: Array<{ blockType?: string; subtitulo?: string }>
        }
        const portada = d?.secciones?.find((s) => s.blockType === 'portada')
        return (
          d?.resumen ||
          portada?.subtitulo ||
          'Compra pallets y lotes con fotos reales y envíos a todo México en Hamsco Store México.'
        )
      },
      generateImage: ({ doc }) => {
        const d = doc as {
          imagenPortada?: number | string | { id: number | string }
          secciones?: Array<{
            blockType?: string
            imagen?: number | string | { id: number | string }
          }>
        }
        const portada = d?.secciones?.find((s) => s.blockType === 'portada')
        const img = d?.imagenPortada ?? portada?.imagen
        if (!img) return ''
        if (typeof img === 'object' && 'id' in img) {
          return img.id
        }
        return img
      },
      generateURL: ({ doc, collectionConfig }) => {
        const d = doc as { slug?: string; tipo?: string }
        const slug = d?.slug
        if (!slug) return siteUrl
        if (collectionConfig?.slug === 'lotes') return `${siteUrl}/catalogo/${slug}`
        if (collectionConfig?.slug === 'paginas') {
          if (slug === 'inicio') return siteUrl
          if (d?.tipo === 'legal') return `${siteUrl}/legal/${slug}`
          if (d?.tipo === 'servicios' && slug !== 'servicios') return `${siteUrl}/servicios/${slug}`
          return `${siteUrl}/${slug}`
        }
        return `${siteUrl}/${slug}`
      },
    }),
    s3Storage({
      enabled: r2Config.enabled,
      alwaysInsertFields: true,
      clientUploads: true,
      bucket: r2Config.bucket,
      config: {
        endpoint: r2Config.endpoint || undefined,
        region: 'auto',
        forcePathStyle: true,
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED',
        credentials: {
          accessKeyId: r2Config.accessKeyId,
          secretAccessKey: r2Config.secretAccessKey,
        },
      },
      collections: {
        multimedia: {
          ...(r2Config.prefix ? { prefix: r2Config.prefix } : {}),
          ...(r2Config.publicUrl
            ? {
                disablePayloadAccessControl: true,
                generateFileURL: ({ filename: fileName, prefix }) =>
                  buildR2PublicFileUrl(r2Config.publicUrl!, fileName, prefix),
              }
            : {}),
        },
      },
    }),
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'hamsco-dev-secret-change-in-production',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: databaseUri,
      max: process.env.VERCEL ? 5 : 10,
    },
  }),
  sharp,
})
