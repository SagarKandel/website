import type { PagesContext } from '../_lib/types'

const EXT_MIME: Record<string, string> = {
  webp: 'image/webp',
  avif: 'image/avif',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  pdf: 'application/pdf',
}

function inferContentTypeFromKey(key: string): string {
  const ext = key.split('.').pop()?.toLowerCase() || ''
  return EXT_MIME[ext] || 'application/octet-stream'
}

function resolveKey(param: string | string[] | undefined): string | null {
  const raw = Array.isArray(param) ? param.join('/') : typeof param === 'string' ? param : ''
  const cleaned = raw.replace(/^\/+/, '').trim()
  if (!cleaned || cleaned.includes('..') || cleaned.includes('\\') || /[\0-\x1f]/.test(cleaned)) {
    return null
  }
  return cleaned
}

async function handleMediaRequest(
  context: PagesContext<{ key?: string | string[] }>,
  headOnly: boolean
): Promise<Response> {
  const { request, env, params } = context
  if (!env.MEDIA) {
    return new Response('Media storage unavailable', { status: 503 })
  }

  const key = resolveKey(params.key)
  if (!key) {
    return new Response('Invalid media key', { status: 400 })
  }

  const object = await env.MEDIA.get(key)
  if (!object) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }

  const contentType = object.httpMetadata?.contentType || inferContentTypeFromKey(key)
  const headers = new Headers()
  headers.set('Content-Type', contentType)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  headers.set('ETag', object.httpEtag)
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Content-Length', String(object.size))

  if (contentType === 'image/svg+xml') {
    headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox")
  }

  const ifNoneMatch = request.headers.get('If-None-Match')
  if (ifNoneMatch && (ifNoneMatch === object.httpEtag || ifNoneMatch === `"${object.etag}"`)) {
    return new Response(null, { status: 304, headers })
  }

  return new Response(headOnly ? null : object.body, {
    status: 200,
    headers,
  })
}

export async function onRequestGet(context: PagesContext<{ key?: string | string[] }>): Promise<Response> {
  return handleMediaRequest(context, false)
}

export async function onRequestHead(context: PagesContext<{ key?: string | string[] }>): Promise<Response> {
  return handleMediaRequest(context, true)
}
