import type { PagesContext } from '../../../../_lib/types'
import {
  ensureSchema,
  jsonResponse,
  mapCertRow,
  mapEducationRow,
  mapExperienceRow,
  mapProjectRow,
  mapSkillRow,
} from '../../../../_lib/db'

function toStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean)
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

function optStr(val: unknown, maxLen = 2000): string | null {
  if (val === null || val === undefined) return null
  const s = String(val).trim()
  return s ? s.slice(0, maxLen) : null
}

function reqStr(val: unknown, maxLen = 5000): string {
  return String(val ?? '').trim().slice(0, maxLen)
}

export async function onRequestPut(
  context: PagesContext<{ collection?: string; id?: string }>
): Promise<Response> {
  const { request, env, params } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  const id = String(params.id || '').trim()
  if (!id) return jsonResponse({ error: 'Item ID is required.' }, 400)

  await ensureSchema(env.DB)

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400)
  }

  const now = new Date().toISOString()
  const order = Number.isFinite(Number(body.order)) ? Number(body.order) : 0

  switch (params.collection) {
    case 'experience': {
      const existing = await env.DB.prepare('SELECT id FROM experience WHERE id = ?').bind(id).first()
      if (!existing) return jsonResponse({ error: 'Experience item not found.' }, 404)

      await env.DB.prepare(
        `UPDATE experience
         SET company = ?, role = ?, location = ?, start_date = ?, end_date = ?, description = ?, tech_json = ?, logo_url = ?, sort_order = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          reqStr(body.company, 200),
          reqStr(body.role, 200),
          optStr(body.location, 200),
          reqStr(body.startDate, 80),
          optStr(body.endDate, 80),
          reqStr(body.description, 10000),
          JSON.stringify(toStringArray(body.tech)),
          optStr(body.logoUrl, 1000),
          order,
          now,
          id
        )
        .run()
      const row = await env.DB.prepare('SELECT * FROM experience WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapExperienceRow(row) : { id })
    }

    case 'skills': {
      const existing = await env.DB.prepare('SELECT id FROM skills WHERE id = ?').bind(id).first()
      if (!existing) return jsonResponse({ error: 'Skill item not found.' }, 404)

      const level = Math.min(100, Math.max(0, Number(body.level ?? 85) || 85))
      await env.DB.prepare(
        `UPDATE skills SET name = ?, category = ?, level = ?, sort_order = ?, updated_at = ? WHERE id = ?`
      )
        .bind(reqStr(body.name, 160), reqStr(body.category, 160), level, order, now, id)
        .run()
      const row = await env.DB.prepare('SELECT * FROM skills WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapSkillRow(row) : { id })
    }

    case 'projects': {
      const existing = await env.DB.prepare('SELECT id FROM projects WHERE id = ?').bind(id).first()
      if (!existing) return jsonResponse({ error: 'Project item not found.' }, 404)

      await env.DB.prepare(
        `UPDATE projects
         SET title = ?, category = ?, description = ?, long_desc = ?, metrics = ?, tech_json = ?, github = ?, demo = ?, logo_url = ?, featured = ?, published = ?, sort_order = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          reqStr(body.title, 240),
          reqStr(body.category || 'Infrastructure', 120),
          reqStr(body.description, 3000),
          optStr(body.longDesc, 10000),
          optStr(body.metrics, 300),
          JSON.stringify(toStringArray(body.tech)),
          optStr(body.github, 500),
          optStr(body.demo, 500),
          optStr(body.logoUrl, 1000),
          body.featured ? 1 : 0,
          body.published === false ? 0 : 1,
          order,
          now,
          id
        )
        .run()
      const row = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapProjectRow(row) : { id })
    }

    case 'certifications': {
      const existing = await env.DB.prepare('SELECT id FROM certifications WHERE id = ?').bind(id).first()
      if (!existing) return jsonResponse({ error: 'Certification item not found.' }, 404)

      await env.DB.prepare(
        `UPDATE certifications
         SET name = ?, issuer = ?, issued_date = ?, credential_id = ?, credential_url = ?, logo_url = ?, category = ?, sort_order = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          reqStr(body.name, 240),
          reqStr(body.issuer, 200),
          reqStr(body.issuedDate, 80),
          optStr(body.credentialId, 200),
          optStr(body.credentialUrl, 1000),
          optStr(body.logoUrl, 1000),
          reqStr(body.category || 'Certification', 120),
          order,
          now,
          id
        )
        .run()
      const row = await env.DB.prepare('SELECT * FROM certifications WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapCertRow(row) : { id })
    }

    case 'education': {
      const existing = await env.DB.prepare('SELECT id FROM education WHERE id = ?').bind(id).first()
      if (!existing) return jsonResponse({ error: 'Education item not found.' }, 404)

      await env.DB.prepare(
        `UPDATE education
         SET institution = ?, degree = ?, location = ?, start_date = ?, end_date = ?, details = ?, logo_url = ?, sort_order = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          reqStr(body.institution, 240),
          reqStr(body.degree, 240),
          optStr(body.location, 200),
          reqStr(body.startDate, 80),
          optStr(body.endDate, 80),
          optStr(body.details, 5000),
          optStr(body.logoUrl, 1000),
          order,
          now,
          id
        )
        .run()
      const row = await env.DB.prepare('SELECT * FROM education WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapEducationRow(row) : { id })
    }

    default:
      return jsonResponse({ error: 'Unknown CMS collection.' }, 404)
  }
}

export async function onRequestDelete(
  context: PagesContext<{ collection?: string; id?: string }>
): Promise<Response> {
  const { env, params } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  const id = String(params.id || '').trim()
  if (!id) return jsonResponse({ error: 'Item ID is required.' }, 400)

  await ensureSchema(env.DB)

  const allowedTables = new Set(['experience', 'skills', 'projects', 'certifications', 'education'])
  const table = String(params.collection || '')
  if (!allowedTables.has(table)) {
    return jsonResponse({ error: 'Unknown CMS collection.' }, 404)
  }

  await env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run()
  return jsonResponse({ ok: true, id })
}
