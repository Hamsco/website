export type MtaStsMode = 'enforce' | 'testing' | 'none'

const DEFAULT_MODE: MtaStsMode = 'testing'
const DEFAULT_MX_HOSTS = [
  'aspmx.l.google.com',
  '*.aspmx.l.google.com',
  '*.googlemail.com',
  'smtp.google.com',
]
const DEFAULT_MAX_AGE = 604800 // 7 días (recomendado en modo testing; RFC 8461 máx: 31557600)
const MAX_ALLOWED_AGE = 31557600

// RFC 8461 Section 3.2: hostname o wildcard de un solo nivel (*.ejemplo.com)
const MX_PATTERN =
  /^(?:\*\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i

function parseMode(raw?: string): MtaStsMode {
  const normalized = raw?.trim().toLowerCase()
  if (normalized === 'enforce' || normalized === 'testing' || normalized === 'none') {
    return normalized
  }
  return DEFAULT_MODE
}

function parseMxHosts(raw?: string): string[] {
  if (!raw?.trim()) return DEFAULT_MX_HOSTS

  const hosts = raw
    .split(/[\s,;]+/)
    .map((entry) => entry.trim().replace(/\.$/, '').toLowerCase())
    .filter((entry) => entry.length > 0 && MX_PATTERN.test(entry))

  const unique = Array.from(new Set(hosts))
  return unique.length > 0 ? unique : DEFAULT_MX_HOSTS
}

function parseMaxAge(raw?: string): number {
  if (!raw?.trim()) return DEFAULT_MAX_AGE
  const parsed = Number.parseInt(raw.trim(), 10)
  if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_MAX_AGE
  return Math.min(parsed, MAX_ALLOWED_AGE)
}

export interface MtaStsPolicy {
  version: 'STSv1'
  mode: MtaStsMode
  mx: string[]
  maxAge: number
}

export function getMtaStsPolicy(): MtaStsPolicy {
  return {
    version: 'STSv1',
    mode: parseMode(process.env.MTA_STS_MODE),
    mx: parseMxHosts(process.env.MTA_STS_MX),
    maxAge: parseMaxAge(process.env.MTA_STS_MAX_AGE),
  }
}

/**
 * Serializa la política MTA-STS con finales de línea CRLF según RFC 8461 §3.2.
 */
export function serializeMtaStsPolicy(policy: MtaStsPolicy = getMtaStsPolicy()): string {
  const lines = [
    `version: ${policy.version}`,
    `mode: ${policy.mode}`,
    ...policy.mx.map((host) => `mx: ${host}`),
    `max_age: ${policy.maxAge}`,
  ]
  return `${lines.join('\r\n')}\r\n`
}
