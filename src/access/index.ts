import type { Access } from 'payload'

type UsuarioConRol = {
  id?: string | number
  rol?: string | null
} | null

export const publico: Access = () => true

export const autenticado: Access = ({ req }) => Boolean(req.user)

export const publicadoOAutenticado: Access = ({ req }) => {
  if (req.user) return true
  return {
    _status: {
      equals: 'published',
    },
  }
}

export const soloAdministrador: Access = ({ req }) => {
  const user = req.user as UsuarioConRol
  return user?.rol === 'administrador'
}

export const adminOPropioUsuario: Access = ({ req }) => {
  const user = req.user as UsuarioConRol
  if (!user) return false
  if (user.rol === 'administrador') return true
  return {
    id: {
      equals: user.id,
    },
  }
}
