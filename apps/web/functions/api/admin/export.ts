import type { PagesContext } from '../../_lib/types'
import {
  ensureSchema,
  jsonResponse,
  mapLeadRow,
  mapMediaRow,
  mapProjectRow,
  readAllPublicContent,
} from '../../_lib/db'

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { env } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  await ensureSchema(env.DB)
  const content = await readAllPublicContent(env.DB)

  const [leadsRes, mediaRes, allProjectsRes] = await Promise.all([
    env.DB.prepare('SELECT * FROM leads ORDER BY created_at DESC').all<Record<string, unknown>>(),
    env.DB.prepare('SELECT * FROM media_assets ORDER BY created_at DESC').all<Record<string, unknown>>(),
    env.DB.prepare('SELECT * FROM projects ORDER BY sort_order ASC, created_at ASC').all<
      Record<string, unknown>
    >(),
  ])

  return jsonResponse({
    exportedAt: new Date().toISOString(),
    version: 2,
    settings: content.settings,
    experience: content.experience,
    skills: content.skills,
    projects: allProjectsRes.results.map(mapProjectRow),
    certifications: content.certifications,
    education: content.education,
    leads: leadsRes.results.map(mapLeadRow),
    media: mediaRes.results.map(mapMediaRow),
  })
}
