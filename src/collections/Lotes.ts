import type { CollectionConfig, NumberFieldSingleValidation } from 'payload'
import { slugField } from 'payload'

import { autenticado, publicadoOAutenticado } from '../access'

const validarPrecioUnico: NumberFieldSingleValidation = (value, { siblingData }) => {
  if ((siblingData as { modoPrecio?: string })?.modoPrecio !== 'rango') {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return 'Ingresa el precio único en MXN.'
    }
  }
  return true
}

const validarPrecioMin: NumberFieldSingleValidation = (value, { siblingData }) => {
  if ((siblingData as { modoPrecio?: string })?.modoPrecio === 'rango') {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return 'Ingresa el precio mínimo en MXN.'
    }
  }
  return true
}

const validarPrecioMax: NumberFieldSingleValidation = (value, { siblingData }) => {
  const data = siblingData as { modoPrecio?: string; precioMin?: number }
  if (data?.modoPrecio === 'rango') {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return 'Ingresa el precio máximo en MXN.'
    }
    if (typeof data.precioMin === 'number' && typeof value === 'number' && value < data.precioMin) {
      return 'El precio máximo debe ser mayor o igual al precio mínimo.'
    }
  }
  return true
}

export const Lotes: CollectionConfig = {
  slug: 'lotes',
  labels: {
    singular: 'Lote / Pallet',
    plural: 'Lotes y Pallets',
  },
  admin: {
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'origen', 'categoria', 'disponibilidad', 'destacado', '_status'],
    group: 'Catálogo',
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
          name: 'titulo',
          label: 'Nombre del lote o pallet',
          type: 'text',
          required: true,
        },
        {
          name: 'sku',
          label: 'Código / SKU',
          type: 'text',
          unique: true,
          admin: {
            placeholder: 'HAM-PAL-001',
          },
        },
      ],
    },
    {
      name: 'modoPrecio',
      label: 'Tipo de precio',
      type: 'radio',
      required: true,
      defaultValue: 'unico',
      options: [
        { label: 'Precio único', value: 'unico' },
        { label: 'Rango mín / máx', value: 'rango' },
      ],
      admin: {
        layout: 'horizontal',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'precio',
          label: 'Precio único (MXN)',
          type: 'number',
          min: 0,
          admin: {
            condition: (_, siblingData) => siblingData?.modoPrecio !== 'rango',
          },
          validate: validarPrecioUnico,
        },
        {
          name: 'precioMin',
          label: 'Precio desde (MXN)',
          type: 'number',
          min: 0,
          admin: {
            condition: (_, siblingData) => siblingData?.modoPrecio === 'rango',
          },
          validate: validarPrecioMin,
        },
        {
          name: 'precioMax',
          label: 'Precio hasta (MXN)',
          type: 'number',
          min: 0,
          admin: {
            condition: (_, siblingData) => siblingData?.modoPrecio === 'rango',
          },
          validate: validarPrecioMax,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'valorRetail',
          label: 'Valor retail estimado (MXN)',
          type: 'number',
          min: 0,
        },
        {
          name: 'piezasEstimadas',
          label: 'Piezas aproximadas',
          type: 'text',
          admin: {
            placeholder: 'Ej. 80–120 piezas',
          },
        },
      ],
    },
    {
      name: 'resumen',
      label: 'Resumen comercial',
      type: 'textarea',
      required: true,
    },
    {
      name: 'descripcion',
      label: 'Descripción detallada y condiciones',
      type: 'richText',
    },
    {
      name: 'imagenPortada',
      label: 'Foto principal (tarima o lote real)',
      type: 'upload',
      relationTo: 'multimedia',
      filterOptions: {
        mimeType: { contains: 'image' },
      },
    },
    {
      name: 'galeria',
      label: 'Galería de fotos reales',
      type: 'upload',
      relationTo: 'multimedia',
      hasMany: true,
      filterOptions: {
        mimeType: { contains: 'image' },
      },
    },
    {
      name: 'mensajeWhatsapp',
      label: 'Mensaje personalizado de WhatsApp (opcional)',
      type: 'text',
      admin: {
        description: 'Si queda vacío, se genera automáticamente con el título, origen y SKU.',
      },
    },
    slugField({ useAsSlug: 'titulo' }),
    {
      name: 'categoria',
      label: 'Categoría',
      type: 'relationship',
      relationTo: 'categorias',
      required: true,
      maxDepth: 1,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'origen',
      label: 'Origen / Proveedor',
      type: 'relationship',
      relationTo: 'origenes',
      required: true,
      maxDepth: 1,
      index: true,
      filterOptions: {
        activo: { equals: true },
      },
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'modalidad',
      label: 'Modalidad de venta',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'mayoreo',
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
      name: 'condicion',
      label: 'Condición de mercancía',
      type: 'select',
      required: true,
      defaultValue: 'mixto-ab',
      options: [
        { label: 'Nuevo / Sobreinventario', value: 'nuevo-saldo' },
        { label: 'Devolución revisada', value: 'devolucion-revisada' },
        { label: 'Empaque dañado (nuevo)', value: 'empaque-danado' },
        { label: 'Mixto Grado A/B', value: 'mixto-ab' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'disponibilidad',
      label: 'Disponibilidad',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'disponible',
      options: [
        { label: 'Disponible', value: 'disponible' },
        { label: 'Últimas unidades', value: 'ultimas-unidades' },
        { label: 'Bajo pedido', value: 'bajo-pedido' },
        { label: 'Agotado', value: 'agotado' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'destacado',
      label: 'Destacar en inicio',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
