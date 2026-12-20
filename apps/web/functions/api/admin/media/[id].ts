import type { PagesContext } from '../../../_lib/types'
import { ensureSchema, jsonResponse, mapMediaRow } from '../../../_lib/db'

const VALID_FOLDERS = new Set(['logos', 'photos', 'documents', 'general'])

export async function onRequestPatch(context: PagesContext<{ id?: string }>): Promise<Response> {
  const { request, env, params } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  const id = String(params.id || '').trim()
  if (!id) return jsonResponse({ error: 'Media ID is required.' }, 400)

  await ensureSchema(env.DB)

  const existing = await env.DB.prepare('SELECT * FROM media_assets WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>()
  if (!existing) return jsonResponse({ error: 'Media asset not found.' }, 404)

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400)
  }

  const nextFilename =
    typeof body.filename === 'string' && body.filename.trim()
      ? body.filename.trim().slice(0, 140)
      : String(existing.filename)
  const nextAlt =
    typeof body.alt === 'string' ? body.alt.trim().slice(0, 300) : String(existing.alt || '')
  const nextFolder =
    typeof body.folder === 'string' && VALID_FOLDERS.has(body.folder.toLowerCase())
      ? body.folder.toLowerCase()
      : String(existing.folder || 'general')

  await env.DB.prepare('UPDATE media_assets SET filename = ?, alt = ?, folder = ? WHERE id = ?')
    .bind(nextFilename, nextAlt, nextFolder, id)
    .run()

  const updated = await env.DB.prepare('SELECT * FROM media_assets WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>()

  return jsonResponse(updated ? mapMediaRow(updated) : { id, filename: nextFilename, alt: nextAlt, folder: nextFolder })
}

export async function onRequestDelete(context: PagesContext<{ id?: string }>): Promise<Response> {
  const { env, params } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  const id = String(params.id || '').trim()
  if (!id) return jsonResponse({ error: 'Media ID is required.' }, 400)

  await ensureSchema(env.DB)

  const existing = await env.DB.prepare('SELECT id, r2_key FROM media_assets WHERE id = ?')
    .bind(id)
    .first<{ id: string; r2_key: string }>()
  if (!existing) return jsonResponse({ error: 'Media asset not found.' }, 404)

  if (env.MEDIA && existing.r2_key) {
    try {
      await env.MEDIA.delete(existing.r2_key)
    } catch (err) {
      console.error('Failed to delete R2 object:', existing.r2_key, err)
    }
  }

  await env.DB.prepare('DELETE FROM media_assets WHERE id = ?').bind(id).run()
  return jsonResponse({ ok: true, id })
}
