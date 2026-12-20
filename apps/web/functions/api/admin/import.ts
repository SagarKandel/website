import type { PagesContext } from '../../_lib/types'
import { ensureSchema, jsonResponse, newId } from '../../_lib/db'

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  await ensureSchema(env.DB)

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return jsonResponse({ error: 'Invalid backup JSON.' }, 400)
  }

  const now = new Date().toISOString()
  const counts: Record<string, number> = {}

  if (body.settings && typeof body.settings === 'object' && !Array.isArray(body.settings)) {
    const entries = Object.entries(body.settings as Record<string, unknown>)
    if (entries.length > 0) {
      await env.DB.batch(
        entries.map(([k, v]) =>
          env.DB.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)').bind(
            String(k),
            String(v ?? ''),
            now
          )
        )
      )
      counts.settings = entries.length
    }
  }

  if (Array.isArray(body.experience)) {
    await env.DB.prepare('DELETE FROM experience').run()
    if (body.experience.length > 0) {
      await env.DB.batch(
        body.experience.map((e: Record<string, unknown>, idx) =>
          env.DB.prepare(
            `INSERT OR REPLACE INTO experience (id, company, role, location, start_date, end_date, description, tech_json, logo_url, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            String(e.id || newId('exp')),
            String(e.company || ''),
            String(e.role || ''),
            e.location ? String(e.location) : null,
            String(e.startDate || ''),
            e.endDate ? String(e.endDate) : null,
            String(e.description || ''),
            JSON.stringify(Array.isArray(e.tech) ? e.tech.map(String) : []),
            e.logoUrl ? String(e.logoUrl) : null,
            Number(e.order ?? idx),
            now,
            now
          )
        )
      )
    }
    counts.experience = body.experience.length
  }

  if (Array.isArray(body.skills)) {
    await env.DB.prepare('DELETE FROM skills').run()
    if (body.skills.length > 0) {
      await env.DB.batch(
        body.skills.map((s: Record<string, unknown>, idx) =>
          env.DB.prepare(
            `INSERT OR REPLACE INTO skills (id, name, category, level, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            String(s.id || newId('sk')),
            String(s.name || ''),
            String(s.category || 'Enterprise Networking'),
            Number(s.level ?? 85),
            Number(s.order ?? idx),
            now,
            now
          )
        )
      )
    }
    counts.skills = body.skills.length
  }

  if (Array.isArray(body.projects)) {
    await env.DB.prepare('DELETE FROM projects').run()
    if (body.projects.length > 0) {
      await env.DB.batch(
        body.projects.map((p: Record<string, unknown>, idx) =>
          env.DB.prepare(
            `INSERT OR REPLACE INTO projects (id, title, category, description, long_desc, metrics, tech_json, github, demo, logo_url, featured, published, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            String(p.id || newId('proj')),
            String(p.title || ''),
            String(p.category || 'Infrastructure'),
            String(p.description || ''),
            p.longDesc ? String(p.longDesc) : null,
            p.metrics ? String(p.metrics) : null,
            JSON.stringify(Array.isArray(p.tech) ? p.tech.map(String) : []),
            p.github ? String(p.github) : null,
            p.demo ? String(p.demo) : null,
            p.logoUrl ? String(p.logoUrl) : null,
            p.featured ? 1 : 0,
            p.published === false ? 0 : 1,
            Number(p.order ?? idx),
            now,
            now
          )
        )
      )
    }
    counts.projects = body.projects.length
  }

  if (Array.isArray(body.certifications)) {
    await env.DB.prepare('DELETE FROM certifications').run()
    if (body.certifications.length > 0) {
      await env.DB.batch(
        body.certifications.map((c: Record<string, unknown>, idx) =>
          env.DB.prepare(
            `INSERT OR REPLACE INTO certifications (id, name, issuer, issued_date, credential_id, credential_url, logo_url, category, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            String(c.id || newId('cert')),
            String(c.name || ''),
            String(c.issuer || ''),
            String(c.issuedDate || ''),
            c.credentialId ? String(c.credentialId) : null,
            c.credentialUrl ? String(c.credentialUrl) : null,
            c.logoUrl ? String(c.logoUrl) : null,
            String(c.category || 'Certification'),
            Number(c.order ?? idx),
            now,
            now
          )
        )
      )
    }
    counts.certifications = body.certifications.length
  }

  if (Array.isArray(body.education)) {
    await env.DB.prepare('DELETE FROM education').run()
    if (body.education.length > 0) {
      await env.DB.batch(
        body.education.map((e: Record<string, unknown>, idx) =>
          env.DB.prepare(
            `INSERT OR REPLACE INTO education (id, institution, degree, location, start_date, end_date, details, logo_url, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            String(e.id || newId('edu')),
            String(e.institution || ''),
            String(e.degree || ''),
            e.location ? String(e.location) : null,
            String(e.startDate || ''),
            e.endDate ? String(e.endDate) : null,
            e.details ? String(e.details) : null,
            e.logoUrl ? String(e.logoUrl) : null,
            Number(e.order ?? idx),
            now,
            now
          )
        )
      )
    }
    counts.education = body.education.length
  }

  return jsonResponse({ ok: true, restored: counts })
}
