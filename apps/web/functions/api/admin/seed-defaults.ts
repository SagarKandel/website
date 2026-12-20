import type { PagesContext } from '../../_lib/types'
import { jsonResponse, seedDefaults } from '../../_lib/db'

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  let force = false
  try {
    const body = (await request.json()) as { force?: boolean }
    force = Boolean(body?.force)
  } catch {
    force = false
  }

  await seedDefaults(env.DB, force)
  return jsonResponse({ ok: true, force })
}
