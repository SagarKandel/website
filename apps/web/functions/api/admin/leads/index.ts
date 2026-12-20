import type { PagesContext } from '../../../_lib/types'
import { ensureSchema, jsonResponse, mapLeadRow } from '../../../_lib/db'

const VALID_STATUSES = new Set(['NEW', 'READ', 'REPLIED', 'ARCHIVED'])

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { request, env } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  await ensureSchema(env.DB)

  const url = new URL(request.url)
  const status = (url.searchParams.get('status') || '').toUpperCase()
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 100)))

  const res = VALID_STATUSES.has(status)
    ? await env.DB.prepare('SELECT * FROM leads WHERE status = ? ORDER BY created_at DESC LIMIT ?')
        .bind(status, limit)
        .all<Record<string, unknown>>()
    : await env.DB.prepare('SELECT * FROM leads ORDER BY created_at DESC LIMIT ?')
        .bind(limit)
        .all<Record<string, unknown>>()

  return jsonResponse({
    leads: res.results.map(mapLeadRow),
  })
}
