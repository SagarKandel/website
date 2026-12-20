import type { PagesContext } from '../../_lib/types'
import { ensureSchema, jsonResponse, seedDefaults } from '../../_lib/db'

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { env, data } = context

  if (!env.DB) {
    return jsonResponse({ error: 'D1 database binding is missing.' }, 503)
  }

  try {
    await ensureSchema(env.DB)
    await seedDefaults(env.DB, false)

    const [
      leadsTotal,
      leadsNew,
      expCount,
      projCount,
      skillCount,
      certCount,
      eduCount,
      mediaCount,
    ] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) as c FROM leads').first<{ c: number }>(),
      env.DB.prepare("SELECT COUNT(*) as c FROM leads WHERE status = 'NEW'").first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) as c FROM experience').first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) as c FROM projects').first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) as c FROM skills').first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) as c FROM certifications').first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) as c FROM education').first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) as c FROM media_assets').first<{ c: number }>(),
    ])

    return jsonResponse({
      admin: data.admin,
      storage: {
        db: 'ok',
        media: Boolean(env.MEDIA),
        turnstile: Boolean(env.TURNSTILE_SECRET_KEY),
      },
      counts: {
        leadsTotal: Number(leadsTotal?.c ?? 0),
        leadsNew: Number(leadsNew?.c ?? 0),
        experience: Number(expCount?.c ?? 0),
        projects: Number(projCount?.c ?? 0),
        skills: Number(skillCount?.c ?? 0),
        certifications: Number(certCount?.c ?? 0),
        education: Number(eduCount?.c ?? 0),
        media: Number(mediaCount?.c ?? 0),
      },
    })
  } catch (err) {
    console.error('GET /api/admin/me failed:', err)
    return jsonResponse({ error: 'Failed to load admin session summary.' }, 500)
  }
}
