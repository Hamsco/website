const DEFAULT_SITE_URL = 'https://hamsco.com.mx'

function normalizeOrigin(raw?: string | null): string | null {
  const value = raw?.trim()
  if (!value) return null
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`
  try {
    const parsed = new URL(withProtocol)
    return parsed.origin
  } catch {
    return null
  }
}

/**
 * Resuelve la URL pública del sitio priorizando NEXT_PUBLIC_SITE_URL y las
 * variables automáticas de despliegue de Vercel (producción y previews).
 */
export function getSiteUrl(): string {
  return (
    normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ||
    normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
    normalizeOrigin(process.env.VERCEL_URL) ||
    DEFAULT_SITE_URL
  )
}

/**
 * Lista de orígenes permitidos para CORS/CSRF de PayloadCMS en producción,
 * despliegues preview de Vercel y desarrollo local.
 */
export function getAllowedOrigins(): string[] {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
    DEFAULT_SITE_URL,
    'https://www.hamsco.com.mx',
    ...(process.env.NODE_ENV !== 'production'
      ? ['http://localhost:3000', 'http://127.0.0.1:3000']
      : []),
  ]

  const origins = new Set<string>()
  for (const candidate of candidates) {
    const normalized = normalizeOrigin(candidate)
    if (normalized) origins.add(normalized)
  }
  return Array.from(origins)
}

function normalizeBaseUrl(raw?: string | null): string | null {
  const value = raw?.trim()
  if (!value) return null
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`
  try {
    const parsed = new URL(withProtocol)
    const pathname = parsed.pathname.replace(/\/+$/, '')
    return `${parsed.origin}${pathname}`
  } catch {
    return null
  }
}

export interface R2StorageConfig {
  enabled: boolean
  bucket: string
  endpoint: string
  accessKeyId: string
  secretAccessKey: string
  publicUrl: string | null
  prefix: string | undefined
}

/**
 * Resuelve la configuración de Cloudflare R2 (API compatible con S3).
 * Se activa cuando existen bucket, endpoint (o R2_ACCOUNT_ID) y credenciales.
 */
export function getR2Config(): R2StorageConfig {
  const bucket = process.env.R2_BUCKET?.trim() || ''
  const accountId = process.env.R2_ACCOUNT_ID?.trim() || ''
  const endpoint =
    normalizeBaseUrl(process.env.R2_ENDPOINT) ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '')
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || ''
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || ''
  const publicUrl = normalizeBaseUrl(process.env.R2_PUBLIC_URL)
  const prefix = process.env.R2_PREFIX?.trim().replace(/^\/+|\/+$/g, '') || undefined

  return {
    enabled: Boolean(bucket && endpoint && accessKeyId && secretAccessKey),
    bucket,
    endpoint,
    accessKeyId,
    secretAccessKey,
    publicUrl,
    prefix,
  }
}

/**
 * Construye la URL pública de un objeto en Cloudflare R2 respetando el prefijo y
 * codificando cada segmento del nombre de archivo.
 */
export function buildR2PublicFileUrl(
  publicUrl: string,
  filename: string,
  prefix?: string,
): string {
  const base = publicUrl.replace(/\/+$/, '')
  const segments = [prefix, filename]
    .filter((segment): segment is string => Boolean(segment?.trim()))
    .flatMap((segment) => segment.replace(/^\/+|\/+$/g, '').split('/'))
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
  return `${base}/${segments.join('/')}`
}

/**
 * Resuelve la cadena de conexión PostgreSQL compatible con .env local
 * (DATABASE_URI) y con integraciones de Vercel Storage (POSTGRES_URL / DATABASE_URL).
 */
export function getDatabaseUri(): string {
  return (
    process.env.DATABASE_URI?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ''
  )
}
