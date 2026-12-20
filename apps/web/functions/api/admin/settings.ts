import type { PagesContext } from '../../_lib/types'
import { ensureSchema, jsonResponse, seedDefaults } from '../../_lib/db'
import { DEFAULT_SETTINGS } from '../../_lib/defaults'

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { env } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  await ensureSchema(env.DB)
  await seedDefaults(env.DB, false)

  const res = await env.DB.prepare('SELECT key, value FROM settings').all<{ key: string; value: string }>()
  const merged: Record<string, string> = { ...DEFAULT_SETTINGS }
  for (const row of res.results) {
    merged[row.key] = row.value
  }
  return jsonResponse(merged)
}

export async function onRequestPut(context: PagesContext): Promise<Response> {
  const { request, env } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  await ensureSchema(env.DB)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400)
  }

  const entries: Array<[string, string]> = []
  if (Array.isArray(body)) {
    for (const item of body) {
      if (item && typeof item === 'object' && typeof (item as { key?: unknown }).key === 'string') {
        const key = (item as { key: string }).key.trim()
        const value = String((item as { value?: unknown }).value ?? '')
        if (key && key.length <= 120 && value.length <= 20000) {
          entries.push([key, value])
        }
      }
    }
  } else if (body && typeof body === 'object') {
    for (const [k, v] of Object.entries(body as Record<string, unknown>)) {
      const key = k.trim()
      const value = String(v ?? '')
      if (key && key.length <= 120 && value.length <= 20000) {
        entries.push([key, value])
      }
    }
  } else {
    return jsonResponse({ error: 'Settings payload must be an object or array of { key, value }.' }, 400)
  }

  if (entries.length === 0) {
    return jsonResponse({ error: 'No valid settings entries provided.' }, 400)
  }

  const now = new Date().toISOString()
  await env.DB.batch(
    entries.map(([key, value]) =>
      env.DB.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)').bind(
        key,
        value,
        now
      )
    )
  )

  const res = await env.DB.prepare('SELECT key, value FROM settings').all<{ key: string; value: string }>()
  const merged: Record<string, string> = { ...DEFAULT_SETTINGS }
  for (const row of res.results) {
    merged[row.key] = row.value
  }
  return jsonResponse({ ok: true, settings: merged })
}
