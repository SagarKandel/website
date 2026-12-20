import type { D1Database } from './types'
import {
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
} from './defaults'

let schemaEnsured = false

export function newId(prefix: string): string {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${prefix}_${hex}`
}

export function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  })
}

export function safeParseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String)
  if (typeof raw !== 'string' || !raw.trim()) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

/**
 * Idempotently ensures all D1 tables exist so the site never throws 500
 * even before manual `wrangler d1 migrations apply` is executed.
 */
export async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaEnsured) return

  const ddl = [
    `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'NEW', notes TEXT, ip TEXT, country TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE INDEX IF NOT EXISTS idx_leads_status_created ON leads (status, created_at DESC)`,
    `CREATE TABLE IF NOT EXISTS experience (id TEXT PRIMARY KEY, company TEXT NOT NULL, role TEXT NOT NULL, location TEXT, start_date TEXT NOT NULL, end_date TEXT, description TEXT NOT NULL, tech_json TEXT NOT NULL DEFAULT '[]', logo_url TEXT, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS skills (id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 80, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'Infrastructure', description TEXT NOT NULL, long_desc TEXT, metrics TEXT, tech_json TEXT NOT NULL DEFAULT '[]', github TEXT, demo TEXT, logo_url TEXT, featured INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS certifications (id TEXT PRIMARY KEY, name TEXT NOT NULL, issuer TEXT NOT NULL, issued_date TEXT NOT NULL, credential_id TEXT, credential_url TEXT, logo_url TEXT, category TEXT NOT NULL DEFAULT 'Certification', sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS education (id TEXT PRIMARY KEY, institution TEXT NOT NULL, degree TEXT NOT NULL, location TEXT, start_date TEXT NOT NULL, end_date TEXT, details TEXT, logo_url TEXT, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS media_assets (id TEXT PRIMARY KEY, filename TEXT NOT NULL, alt TEXT NOT NULL DEFAULT '', folder TEXT NOT NULL DEFAULT 'general', content_type TEXT NOT NULL, size INTEGER NOT NULL, r2_key TEXT NOT NULL UNIQUE, url TEXT NOT NULL, created_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS rate_limits (bucket_key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL)`,
  ]

  await db.batch(ddl.map((sql) => db.prepare(sql)))
  schemaEnsured = true
}

export async function seedDefaults(db: D1Database, force = false): Promise<void> {
  await ensureSchema(db)
  const now = new Date().toISOString()

  if (force) {
    await db.batch([
      db.prepare('DELETE FROM settings'),
      db.prepare('DELETE FROM experience'),
      db.prepare('DELETE FROM skills'),
      db.prepare('DELETE FROM projects'),
      db.prepare('DELETE FROM certifications'),
      db.prepare('DELETE FROM education'),
    ])
  }

  const settingCount = await db.prepare('SELECT COUNT(*) as c FROM settings').first<{ c: number }>()
  if (force || !settingCount || Number(settingCount.c) === 0) {
    const stmts = Object.entries(DEFAULT_SETTINGS).map(([k, v]) =>
      db
        .prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)')
        .bind(k, v, now)
    )
    await db.batch(stmts)
  }

  const expCount = await db.prepare('SELECT COUNT(*) as c FROM experience').first<{ c: number }>()
  if (force || !expCount || Number(expCount.c) === 0) {
    await db.batch(
      DEFAULT_EXPERIENCES.map((e) =>
        db
          .prepare(
            `INSERT OR REPLACE INTO experience (id, company, role, location, start_date, end_date, description, tech_json, logo_url, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`
          )
          .bind(e.id, e.company, e.role, e.location, e.startDate, e.endDate, e.description, JSON.stringify(e.tech), e.order, now, now)
      )
    )
  }

  const skillCount = await db.prepare('SELECT COUNT(*) as c FROM skills').first<{ c: number }>()
  if (force || !skillCount || Number(skillCount.c) === 0) {
    await db.batch(
      DEFAULT_SKILLS.map((s) =>
        db
          .prepare(
            `INSERT OR REPLACE INTO skills (id, name, category, level, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(s.id, s.name, s.category, s.level, s.order, now, now)
      )
    )
  }

  const projCount = await db.prepare('SELECT COUNT(*) as c FROM projects').first<{ c: number }>()
  if (force || !projCount || Number(projCount.c) === 0) {
    await db.batch(
      DEFAULT_PROJECTS.map((p) =>
        db
          .prepare(
            `INSERT OR REPLACE INTO projects (id, title, category, description, long_desc, metrics, tech_json, github, demo, logo_url, featured, published, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?)`
          )
          .bind(
            p.id,
            p.title,
            p.category,
            p.description,
            p.longDesc,
            p.metrics,
            JSON.stringify(p.tech),
            p.github,
            p.demo,
            p.featured ? 1 : 0,
            p.published ? 1 : 0,
            p.order,
            now,
            now
          )
      )
    )
  }

  const certCount = await db.prepare('SELECT COUNT(*) as c FROM certifications').first<{ c: number }>()
  if (force || !certCount || Number(certCount.c) === 0) {
    await db.batch(
      DEFAULT_CERTIFICATIONS.map((c) =>
        db
          .prepare(
            `INSERT OR REPLACE INTO certifications (id, name, issuer, issued_date, credential_id, credential_url, logo_url, category, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`
          )
          .bind(c.id, c.name, c.issuer, c.issuedDate, c.credentialId, c.credentialUrl, c.category, c.order, now, now)
      )
    )
  }

  const eduCount = await db.prepare('SELECT COUNT(*) as c FROM education').first<{ c: number }>()
  if (force || !eduCount || Number(eduCount.c) === 0) {
    await db.batch(
      DEFAULT_EDUCATION.map((e) =>
        db
          .prepare(
            `INSERT OR REPLACE INTO education (id, institution, degree, location, start_date, end_date, details, logo_url, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`
          )
          .bind(e.id, e.institution, e.degree, e.location, e.startDate, e.endDate, e.details, e.order, now, now)
      )
    )
  }
}

export async function readAllPublicContent(db: D1Database) {
  await ensureSchema(db)
  await seedDefaults(db, false)

  const [settingsRes, expRes, skillsRes, projRes, certRes, eduRes] = await Promise.all([
    db.prepare('SELECT key, value FROM settings').all<{ key: string; value: string }>(),
    db.prepare('SELECT * FROM experience ORDER BY sort_order ASC, created_at ASC').all<Record<string, unknown>>(),
    db.prepare('SELECT * FROM skills ORDER BY category ASC, sort_order ASC').all<Record<string, unknown>>(),
    db.prepare('SELECT * FROM projects WHERE published = 1 ORDER BY sort_order ASC, created_at ASC').all<Record<string, unknown>>(),
    db.prepare('SELECT * FROM certifications ORDER BY sort_order ASC, created_at ASC').all<Record<string, unknown>>(),
    db.prepare('SELECT * FROM education ORDER BY sort_order ASC, created_at ASC').all<Record<string, unknown>>(),
  ])

  const settings: Record<string, string> = { ...DEFAULT_SETTINGS }
  for (const row of settingsRes.results) {
    settings[row.key] = row.value
  }

  return {
    settings,
    experience: expRes.results.map(mapExperienceRow),
    skills: skillsRes.results.map(mapSkillRow),
    projects: projRes.results.map(mapProjectRow),
    certifications: certRes.results.map(mapCertRow),
    education: eduRes.results.map(mapEducationRow),
  }
}

export function mapExperienceRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    company: String(r.company),
    role: String(r.role),
    location: r.location ? String(r.location) : null,
    startDate: String(r.start_date),
    endDate: r.end_date ? String(r.end_date) : null,
    description: String(r.description),
    tech: safeParseJsonArray(r.tech_json),
    logoUrl: r.logo_url ? String(r.logo_url) : null,
    order: Number(r.sort_order ?? 0),
  }
}

export function mapSkillRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    name: String(r.name),
    category: String(r.category),
    level: Number(r.level ?? 80),
    order: Number(r.sort_order ?? 0),
  }
}

export function mapProjectRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    title: String(r.title),
    category: String(r.category || 'Infrastructure'),
    description: String(r.description),
    longDesc: r.long_desc ? String(r.long_desc) : null,
    metrics: r.metrics ? String(r.metrics) : null,
    tech: safeParseJsonArray(r.tech_json),
    github: r.github ? String(r.github) : null,
    demo: r.demo ? String(r.demo) : null,
    logoUrl: r.logo_url ? String(r.logo_url) : null,
    featured: Boolean(r.featured),
    published: r.published === undefined ? true : Boolean(r.published),
    order: Number(r.sort_order ?? 0),
  }
}

export function mapCertRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    name: String(r.name),
    issuer: String(r.issuer),
    issuedDate: String(r.issued_date),
    credentialId: r.credential_id ? String(r.credential_id) : null,
    credentialUrl: r.credential_url ? String(r.credential_url) : null,
    logoUrl: r.logo_url ? String(r.logo_url) : null,
    category: String(r.category || 'Certification'),
    order: Number(r.sort_order ?? 0),
  }
}

export function mapEducationRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    institution: String(r.institution),
    degree: String(r.degree),
    location: r.location ? String(r.location) : null,
    startDate: String(r.start_date),
    endDate: r.end_date ? String(r.end_date) : null,
    details: r.details ? String(r.details) : null,
    logoUrl: r.logo_url ? String(r.logo_url) : null,
    order: Number(r.sort_order ?? 0),
  }
}

export function mapLeadRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    subject: String(r.subject),
    message: String(r.message),
    status: String(r.status || 'NEW') as 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED',
    notes: r.notes ? String(r.notes) : null,
    country: r.country ? String(r.country) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }
}

export function mapMediaRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    filename: String(r.filename),
    alt: String(r.alt || ''),
    folder: String(r.folder || 'general') as 'logos' | 'photos' | 'documents' | 'general',
    contentType: String(r.content_type),
    size: Number(r.size || 0),
    r2Key: String(r.r2_key),
    url: String(r.url),
    createdAt: String(r.created_at),
  }
}

/**
 * Durable D1 per-IP sliding window rate limiter.
 */
export async function checkDurableRateLimit(
  db: D1Database,
  bucketKey: string,
  maxRequests: number,
  windowMs: number
): Promise<{ limited: boolean; retryAfterSec: number }> {
  await ensureSchema(db)
  const now = Date.now()

  const existing = await db
    .prepare('SELECT count, reset_at FROM rate_limits WHERE bucket_key = ?')
    .bind(bucketKey)
    .first<{ count: number; reset_at: number }>()

  if (!existing || now >= Number(existing.reset_at)) {
    const resetAt = now + windowMs
    await db
      .prepare('INSERT OR REPLACE INTO rate_limits (bucket_key, count, reset_at) VALUES (?, 1, ?)')
      .bind(bucketKey, resetAt)
      .run()
    return { limited: false, retryAfterSec: 0 }
  }

  const nextCount = Number(existing.count) + 1
  if (nextCount > maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((Number(existing.reset_at) - now) / 1000))
    return { limited: true, retryAfterSec }
  }

  await db
    .prepare('UPDATE rate_limits SET count = ? WHERE bucket_key = ?')
    .bind(nextCount, bucketKey)
    .run()

  return { limited: false, retryAfterSec: 0 }
}
