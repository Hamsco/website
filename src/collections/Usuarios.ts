import type { CollectionConfig } from 'payload'

import { adminOPropioUsuario, soloAdministrador } from '../access'

export const Usuarios: CollectionConfig = {
  slug: 'usuarios',
  labels: {
    singular: 'Usuario',
    plural: 'Usuarios',
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'nombre', 'rol'],
    group: 'Administración',
  },
  auth: true,
  access: {
    create: soloAdministrador,
    read: adminOPropioUsuario,
    update: adminOPropioUsuario,
    delete: soloAdministrador,
  },
  fields: [
    {
      name: 'nombre',
      label: 'Nombre completo',
      type: 'text',
      required: true,
    },
    {
      name: 'rol',
      label: 'Rol',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      options: [
        { label: 'Administrador', value: 'administrador' },
        { label: 'Editor de catálogo', value: 'editor' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
