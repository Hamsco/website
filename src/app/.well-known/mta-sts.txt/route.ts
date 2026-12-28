import { serializeMtaStsPolicy } from '@/lib/mta-sts'

export const dynamic = 'force-dynamic'

export function GET(): Response {
  const body = serializeMtaStsPolicy()

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}
