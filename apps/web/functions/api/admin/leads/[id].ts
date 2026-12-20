import type { PagesContext } from '../../../_lib/types'
import { ensureSchema, jsonResponse, mapLeadRow } from '../../../_lib/db'

const VALID_STATUSES = new Set(['NEW', 'READ', 'REPLIED', 'ARCHIVED'])

export async function onRequestPatch(context: PagesContext<{ id?: string }>): Promise<Response> {
  const { request, env, params } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  const id = String(params.id || '').trim()
  if (!id) return jsonResponse({ error: 'Lead ID is required.' }, 400)

  await ensureSchema(env.DB)

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400)
  }

  const existing = await env.DB.prepare('SELECT * FROM leads WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>()
  if (!existing) return jsonResponse({ error: 'Lead not found.' }, 404)

  const nextStatus =
    typeof body.status === 'string' && VALID_STATUSES.has(body.status.toUpperCase())
      ? body.status.toUpperCase()
      : String(existing.status || 'NEW')
  const nextNotes =
    body.notes === undefined
      ? existing.notes
      : body.notes === null
        ? null
        : String(body.notes).slice(0, 5000)

  const now = new Date().toISOString()
  await env.DB.prepare('UPDATE leads SET status = ?, notes = ?, updated_at = ? WHERE id = ?')
    .bind(nextStatus, nextNotes ?? null, now, id)
    .run()

  const updated = await env.DB.prepare('SELECT * FROM leads WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>()

  return jsonResponse(updated ? mapLeadRow(updated) : { id, status: nextStatus, notes: nextNotes })
}

export async function onRequestDelete(context: PagesContext<{ id?: string }>): Promise<Response> {
  const { env, params } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  const id = String(params.id || '').trim()
  if (!id) return jsonResponse({ error: 'Lead ID is required.' }, 400)

  await ensureSchema(env.DB)
  await env.DB.prepare('DELETE FROM leads WHERE id = ?').bind(id).run()
  return jsonResponse({ ok: true, id })
}
