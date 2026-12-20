import type { PagesContext } from '../../../../_lib/types'
import {
  ensureSchema,
  jsonResponse,
  mapCertRow,
  mapEducationRow,
  mapExperienceRow,
  mapProjectRow,
  mapSkillRow,
  newId,
  seedDefaults,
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

export async function onRequestGet(
  context: PagesContext<{ collection?: string }>
): Promise<Response> {
  const { env, params } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  await ensureSchema(env.DB)
  await seedDefaults(env.DB, false)

  switch (params.collection) {
    case 'experience': {
      const r = await env.DB.prepare(
        'SELECT * FROM experience ORDER BY sort_order ASC, created_at ASC'
      ).all<Record<string, unknown>>()
      return jsonResponse(r.results.map(mapExperienceRow))
    }
    case 'skills': {
      const r = await env.DB.prepare(
        'SELECT * FROM skills ORDER BY category ASC, sort_order ASC'
      ).all<Record<string, unknown>>()
      return jsonResponse(r.results.map(mapSkillRow))
    }
    case 'projects': {
      const r = await env.DB.prepare(
        'SELECT * FROM projects ORDER BY sort_order ASC, created_at ASC'
      ).all<Record<string, unknown>>()
      return jsonResponse(r.results.map(mapProjectRow))
    }
    case 'certifications': {
      const r = await env.DB.prepare(
        'SELECT * FROM certifications ORDER BY sort_order ASC, created_at ASC'
      ).all<Record<string, unknown>>()
      return jsonResponse(r.results.map(mapCertRow))
    }
    case 'education': {
      const r = await env.DB.prepare(
        'SELECT * FROM education ORDER BY sort_order ASC, created_at ASC'
      ).all<Record<string, unknown>>()
      return jsonResponse(r.results.map(mapEducationRow))
    }
    default:
      return jsonResponse({ error: 'Unknown CMS collection.' }, 404)
  }
}

export async function onRequestPost(
  context: PagesContext<{ collection?: string }>
): Promise<Response> {
  const { request, env, params } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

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
      const company = reqStr(body.company, 200)
      const role = reqStr(body.role, 200)
      const startDate = reqStr(body.startDate, 80)
      const description = reqStr(body.description, 10000)
      if (!company || !role || !startDate || !description) {
        return jsonResponse({ error: 'company, role, startDate, and description are required.' }, 400)
      }
      const id = newId('exp')
      await env.DB.prepare(
        `INSERT INTO experience (id, company, role, location, start_date, end_date, description, tech_json, logo_url, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          id,
          company,
          role,
          optStr(body.location, 200),
          startDate,
          optStr(body.endDate, 80),
          description,
          JSON.stringify(toStringArray(body.tech)),
          optStr(body.logoUrl, 1000),
          order,
          now,
          now
        )
        .run()
      const row = await env.DB.prepare('SELECT * FROM experience WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapExperienceRow(row) : { id }, 201)
    }

    case 'skills': {
      const name = reqStr(body.name, 160)
      const category = reqStr(body.category, 160)
      if (!name || !category) {
        return jsonResponse({ error: 'name and category are required.' }, 400)
      }
      const level = Math.min(100, Math.max(0, Number(body.level ?? 85) || 85))
      const id = newId('sk')
      await env.DB.prepare(
        `INSERT INTO skills (id, name, category, level, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(id, name, category, level, order, now, now)
        .run()
      const row = await env.DB.prepare('SELECT * FROM skills WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapSkillRow(row) : { id }, 201)
    }

    case 'projects': {
      const title = reqStr(body.title, 240)
      const description = reqStr(body.description, 3000)
      if (!title || !description) {
        return jsonResponse({ error: 'title and description are required.' }, 400)
      }
      const id = newId('proj')
      await env.DB.prepare(
        `INSERT INTO projects (id, title, category, description, long_desc, metrics, tech_json, github, demo, logo_url, featured, published, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          id,
          title,
          reqStr(body.category || 'Infrastructure', 120),
          description,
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
          now
        )
        .run()
      const row = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapProjectRow(row) : { id }, 201)
    }

    case 'certifications': {
      const name = reqStr(body.name, 240)
      const issuer = reqStr(body.issuer, 200)
      const issuedDate = reqStr(body.issuedDate, 80)
      if (!name || !issuer || !issuedDate) {
        return jsonResponse({ error: 'name, issuer, and issuedDate are required.' }, 400)
      }
      const id = newId('cert')
      await env.DB.prepare(
        `INSERT INTO certifications (id, name, issuer, issued_date, credential_id, credential_url, logo_url, category, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          id,
          name,
          issuer,
          issuedDate,
          optStr(body.credentialId, 200),
          optStr(body.credentialUrl, 1000),
          optStr(body.logoUrl, 1000),
          reqStr(body.category || 'Certification', 120),
          order,
          now,
          now
        )
        .run()
      const row = await env.DB.prepare('SELECT * FROM certifications WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapCertRow(row) : { id }, 201)
    }

    case 'education': {
      const institution = reqStr(body.institution, 240)
      const degree = reqStr(body.degree, 240)
      const startDate = reqStr(body.startDate, 80)
      if (!institution || !degree || !startDate) {
        return jsonResponse({ error: 'institution, degree, and startDate are required.' }, 400)
      }
      const id = newId('edu')
      await env.DB.prepare(
        `INSERT INTO education (id, institution, degree, location, start_date, end_date, details, logo_url, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          id,
          institution,
          degree,
          optStr(body.location, 200),
          startDate,
          optStr(body.endDate, 80),
          optStr(body.details, 5000),
          optStr(body.logoUrl, 1000),
          order,
          now,
          now
        )
        .run()
      const row = await env.DB.prepare('SELECT * FROM education WHERE id = ?').bind(id).first<Record<string, unknown>>()
      return jsonResponse(row ? mapEducationRow(row) : { id }, 201)
    }

    default:
      return jsonResponse({ error: 'Unknown CMS collection.' }, 404)
  }
}
