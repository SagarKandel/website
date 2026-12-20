#!/usr/bin/env npx tsx
/**
 * One-off migration script: Local exported legacy CMS/leads/media -> Cloudflare D1 + R2 via wrangler.
 *
 * Reads exported files from a local folder (no secrets or keys hardcoded):
 *   <dir>/cms.json              (CMS export: settings, experience, skills, projects, certifications, education, media)
 *   <dir>/leads.json            (Decrypted leads array or { leads: [...] })
 *   <dir>/leads.enc             (Optional AES-256-GCM encrypted leads blob; decrypted using env DATA_ENCRYPTION_KEY or JWT_SECRET)
 *   <dir>/media/                (Media files named by <id>, <id>.<ext>, or matching cms.json media[].filename)
 *
 * Environment variables (read at runtime only — never hardcode):
 *   CLOUDFLARE_API_TOKEN        (Required by wrangler for --remote operations, or run `npx wrangler login`)
 *   CLOUDFLARE_ACCOUNT_ID       (Optional if already configured in wrangler)
 *   DATA_ENCRYPTION_KEY         (Optional: required only if decrypting leads.enc)
 *   JWT_SECRET                  (Optional fallback key for decrypting leads.enc)
 *   D1_DATABASE_NAME            (Defaults to "sagarkandel-db")
 *   R2_BUCKET_NAME              (Defaults to "sagarkandel-media")
 *
 * Usage:
 *   npx tsx scripts/migrate-from-vercel.ts --dir ./export --dry-run
 *   npx tsx scripts/migrate-from-vercel.ts --dir ./export --remote
 */

import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'

interface CliArgs {
  dir: string
  dryRun: boolean
  remote: boolean
  skipMigrations: boolean
}

function parseArgs(argv: string[]): CliArgs {
  let dir = ''
  let dryRun = false
  let remote = false
  let skipMigrations = false

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--dir' && argv[i + 1]) {
      dir = argv[++i]
    } else if (arg === '--dry-run') {
      dryRun = true
    } else if (arg === '--remote') {
      remote = true
    } else if (arg === '--skip-migrations') {
      skipMigrations = true
    } else if (arg === '--help' || arg === '-h') {
      console.log(`Usage: npx tsx scripts/migrate-from-vercel.ts --dir <folder> [--dry-run] [--remote] [--skip-migrations]`)
      process.exit(0)
    }
  }

  if (!dir) {
    console.error('Error: --dir <export-folder> is required.')
    process.exit(1)
  }

  return { dir: path.resolve(dir), dryRun, remote, skipMigrations }
}

const MIME_TO_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'application/pdf': 'pdf',
}

const EXT_TO_MIME: Record<string, string> = {
  webp: 'image/webp',
  avif: 'image/avif',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  pdf: 'application/pdf',
}

function sqlVal(v: unknown): string {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '0'
  if (typeof v === 'boolean') return v ? '1' : '0'
  return `'${String(v).replace(/'/g, "''")}'`
}

async function fileExists(p: string): Promise<boolean> {
  try {
    await fs.access(p)
    return true
  } catch {
    return false
  }
}

function decryptLegacyBlob<T>(rawText: string): T {
  const source = process.env.DATA_ENCRYPTION_KEY?.trim() || process.env.JWT_SECRET?.trim()
  if (!source) {
    throw new Error(
      'Encrypted leads.enc detected, but neither DATA_ENCRYPTION_KEY nor JWT_SECRET is set in environment.'
    )
  }
  const key = crypto.createHash('sha256').update(`sk-store-v1:${source}`).digest()
  const parsed = JSON.parse(rawText) as { iv: string; tag: string; data: string }
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(parsed.iv, 'base64'))
  decipher.setAuthTag(Buffer.from(parsed.tag, 'base64'))
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(parsed.data, 'base64')),
    decipher.final(),
  ])
  return JSON.parse(decrypted.toString('utf8')) as T
}

function runWrangler(args: string[], cwd: string) {
  execFileSync('npx', ['wrangler', ...args], {
    cwd,
    stdio: 'inherit',
  })
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  const dbName = process.env.D1_DATABASE_NAME?.trim() || 'sagarkandel-db'
  const bucketName = process.env.R2_BUCKET_NAME?.trim() || 'sagarkandel-media'
  const webDir = path.resolve(__dirname, '..', 'apps', 'web')
  const modeFlag = opts.remote ? '--remote' : '--local'

  console.log(`\nMigration target: D1="${dbName}" · R2="${bucketName}" (${opts.remote ? 'REMOTE' : 'LOCAL'})`)
  console.log(`Source folder:    ${opts.dir}\n`)

  const now = new Date().toISOString()
  const sqlLines: string[] = []
  const mediaUploads: Array<{ localPath: string; r2Key: string; contentType: string; id: string; filename: string; alt: string; folder: string; size: number; createdAt: string }> = []
  const legacyUrlRewrite = new Map<string, string>()

  // 1. Load cms.json (if present)
  const cmsPath = path.join(opts.dir, 'cms.json')
  let cms: Record<string, any> | null = null
  if (await fileExists(cmsPath)) {
    cms = JSON.parse(await fs.readFile(cmsPath, 'utf8'))
    console.log(`Loaded cms.json`)
  } else {
    console.log(`No cms.json found in ${opts.dir} (skipping CMS tables).`)
  }

  // 2. Discover media files & prepare R2 keys
  const mediaDir = path.join(opts.dir, 'media')
  const cmsMediaList: Array<Record<string, any>> = Array.isArray(cms?.media) ? cms.media : []

  if (await fileExists(mediaDir)) {
    const dirFiles = await fs.readdir(mediaDir)
    const dirFileSet = new Set(dirFiles)

    for (const meta of cmsMediaList) {
      const id = String(meta.id || '')
      if (!id) continue
      const contentType = String(meta.contentType || 'application/octet-stream').toLowerCase()
      const ext = MIME_TO_EXT[contentType] || path.extname(String(meta.filename || '')).replace(/^\./, '') || 'bin'
      const folder = ['logos', 'photos', 'documents', 'general'].includes(String(meta.folder))
        ? String(meta.folder)
        : 'general'

      const candidateNames = [id, `${id}.${ext}`, String(meta.filename || '')].filter(Boolean)
      const matched = candidateNames.find((name) => dirFileSet.has(name))
      if (!matched) continue

      const localPath = path.join(mediaDir, matched)
      const stat = await fs.stat(localPath)
      const r2Key = `${folder}/${id}.${ext}`
      const newUrl = `/media/${r2Key}`

      if (meta.url) legacyUrlRewrite.set(String(meta.url), newUrl)
      legacyUrlRewrite.set(`/content/media/${id}`, newUrl)

      mediaUploads.push({
        localPath,
        r2Key,
        contentType,
        id,
        filename: String(meta.filename || matched),
        alt: String(meta.alt || ''),
        folder,
        size: stat.size,
        createdAt: String(meta.createdAt || now),
      })
    }

    // Also upload any standalone files in media/ not listed in cms.json
    const accountedPaths = new Set(mediaUploads.map((m) => m.localPath))
    for (const fname of dirFiles) {
      const localPath = path.join(mediaDir, fname)
      if (accountedPaths.has(localPath)) continue
      const stat = await fs.stat(localPath)
      if (!stat.isFile()) continue
      const ext = path.extname(fname).replace(/^\./, '').toLowerCase()
      const contentType = EXT_TO_MIME[ext]
      if (!contentType) continue
      const id = `med_${crypto.randomBytes(6).toString('hex')}`
      const folder = contentType === 'application/pdf' ? 'documents' : 'general'
      const r2Key = `${folder}/${id}.${ext}`

      mediaUploads.push({
        localPath,
        r2Key,
        contentType,
        id,
        filename: fname,
        alt: '',
        folder,
        size: stat.size,
        createdAt: now,
      })
    }
  }

  const rewriteUrl = (val: unknown): string | null => {
    if (!val || typeof val !== 'string') return null
    const trimmed = val.trim()
    if (!trimmed) return null
    if (legacyUrlRewrite.has(trimmed)) return legacyUrlRewrite.get(trimmed)!
    for (const [oldUrl, nextUrl] of legacyUrlRewrite.entries()) {
      if (trimmed.endsWith(oldUrl)) return nextUrl
    }
    return trimmed
  }

  // 3. Build SQL for CMS tables
  if (cms) {
    if (cms.settings && typeof cms.settings === 'object') {
      for (const [k, rawVal] of Object.entries(cms.settings)) {
        const v = rewriteUrl(rawVal) ?? String(rawVal ?? '')
        sqlLines.push(
          `INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (${sqlVal(k)}, ${sqlVal(v)}, ${sqlVal(now)});`
        )
      }
    }

    for (const e of Array.isArray(cms.experience) ? cms.experience : []) {
      sqlLines.push(
        `INSERT OR REPLACE INTO experience (id, company, role, location, start_date, end_date, description, tech_json, logo_url, sort_order, created_at, updated_at) VALUES (${sqlVal(e.id)}, ${sqlVal(e.company)}, ${sqlVal(e.role)}, ${sqlVal(e.location ?? null)}, ${sqlVal(e.startDate)}, ${sqlVal(e.endDate ?? null)}, ${sqlVal(e.description)}, ${sqlVal(JSON.stringify(e.tech || []))}, ${sqlVal(rewriteUrl(e.logoUrl))}, ${sqlVal(Number(e.order ?? 0))}, ${sqlVal(e.createdAt || now)}, ${sqlVal(e.updatedAt || now)});`
      )
    }

    for (const s of Array.isArray(cms.skills) ? cms.skills : []) {
      sqlLines.push(
        `INSERT OR REPLACE INTO skills (id, name, category, level, sort_order, created_at, updated_at) VALUES (${sqlVal(s.id)}, ${sqlVal(s.name)}, ${sqlVal(s.category)}, ${sqlVal(Number(s.level ?? 85))}, ${sqlVal(Number(s.order ?? 0))}, ${sqlVal(s.createdAt || now)}, ${sqlVal(s.updatedAt || now)});`
      )
    }

    for (const p of Array.isArray(cms.projects) ? cms.projects : []) {
      sqlLines.push(
        `INSERT OR REPLACE INTO projects (id, title, category, description, long_desc, metrics, tech_json, github, demo, logo_url, featured, published, sort_order, created_at, updated_at) VALUES (${sqlVal(p.id)}, ${sqlVal(p.title)}, ${sqlVal(p.category || 'Infrastructure')}, ${sqlVal(p.description)}, ${sqlVal(p.longDesc ?? null)}, ${sqlVal(p.metrics ?? null)}, ${sqlVal(JSON.stringify(p.tech || []))}, ${sqlVal(p.github ?? null)}, ${sqlVal(p.demo ?? null)}, ${sqlVal(rewriteUrl(p.logoUrl))}, ${sqlVal(Boolean(p.featured))}, ${sqlVal(p.published !== false)}, ${sqlVal(Number(p.order ?? 0))}, ${sqlVal(p.createdAt || now)}, ${sqlVal(p.updatedAt || now)});`
      )
    }

    for (const c of Array.isArray(cms.certifications) ? cms.certifications : []) {
      sqlLines.push(
        `INSERT OR REPLACE INTO certifications (id, name, issuer, issued_date, credential_id, credential_url, logo_url, category, sort_order, created_at, updated_at) VALUES (${sqlVal(c.id)}, ${sqlVal(c.name)}, ${sqlVal(c.issuer)}, ${sqlVal(c.issuedDate)}, ${sqlVal(c.credentialId ?? null)}, ${sqlVal(c.credentialUrl ?? null)}, ${sqlVal(rewriteUrl(c.logoUrl))}, ${sqlVal(c.category || 'Certification')}, ${sqlVal(Number(c.order ?? 0))}, ${sqlVal(c.createdAt || now)}, ${sqlVal(c.updatedAt || now)});`
      )
    }

    for (const ed of Array.isArray(cms.education) ? cms.education : []) {
      sqlLines.push(
        `INSERT OR REPLACE INTO education (id, institution, degree, location, start_date, end_date, details, logo_url, sort_order, created_at, updated_at) VALUES (${sqlVal(ed.id)}, ${sqlVal(ed.institution)}, ${sqlVal(ed.degree)}, ${sqlVal(ed.location ?? null)}, ${sqlVal(ed.startDate)}, ${sqlVal(ed.endDate ?? null)}, ${sqlVal(ed.details ?? null)}, ${sqlVal(rewriteUrl(ed.logoUrl))}, ${sqlVal(Number(ed.order ?? 0))}, ${sqlVal(ed.createdAt || now)}, ${sqlVal(ed.updatedAt || now)});`
      )
    }
  }

  // 4. Load leads.json or encrypted leads.enc
  const leadsJsonPath = path.join(opts.dir, 'leads.json')
  const leadsEncPath = path.join(opts.dir, 'leads.enc')
  let leadsList: Array<Record<string, any>> = []

  if (await fileExists(leadsJsonPath)) {
    const raw = JSON.parse(await fs.readFile(leadsJsonPath, 'utf8'))
    leadsList = Array.isArray(raw) ? raw : Array.isArray(raw?.leads) ? raw.leads : []
    console.log(`Loaded ${leadsList.length} leads from leads.json`)
  } else if (await fileExists(leadsEncPath)) {
    const rawEnc = await fs.readFile(leadsEncPath, 'utf8')
    const decrypted = decryptLegacyBlob<any>(rawEnc)
    leadsList = Array.isArray(decrypted)
      ? decrypted
      : Array.isArray(decrypted?.leads)
        ? decrypted.leads
        : []
    console.log(`Decrypted ${leadsList.length} leads from leads.enc`)
  } else {
    console.log(`No leads.json or leads.enc found (skipping leads).`)
  }

  for (const l of leadsList) {
    sqlLines.push(
      `INSERT OR REPLACE INTO leads (id, name, email, subject, message, status, notes, ip, country, created_at, updated_at) VALUES (${sqlVal(l.id || `lead_${crypto.randomBytes(6).toString('hex')}`)}, ${sqlVal(l.name)}, ${sqlVal(l.email)}, ${sqlVal(l.subject)}, ${sqlVal(l.message)}, ${sqlVal(l.status || 'NEW')}, ${sqlVal(l.notes ?? null)}, ${sqlVal(l.ip ?? null)}, ${sqlVal(l.country ?? null)}, ${sqlVal(l.createdAt || now)}, ${sqlVal(l.updatedAt || now)});`
    )
  }

  // 5. Media asset metadata SQL rows
  for (const m of mediaUploads) {
    sqlLines.push(
      `INSERT OR REPLACE INTO media_assets (id, filename, alt, folder, content_type, size, r2_key, url, created_at) VALUES (${sqlVal(m.id)}, ${sqlVal(m.filename)}, ${sqlVal(m.alt)}, ${sqlVal(m.folder)}, ${sqlVal(m.contentType)}, ${sqlVal(m.size)}, ${sqlVal(m.r2Key)}, ${sqlVal(`/media/${m.r2Key}`)}, ${sqlVal(m.createdAt)});`
    )
  }

  console.log(`\nPrepared ${sqlLines.length} SQL statements and ${mediaUploads.length} R2 media uploads.`)

  if (opts.dryRun) {
    console.log('\n[DRY RUN] No changes applied. First 5 SQL statements:')
    for (const line of sqlLines.slice(0, 5)) {
      console.log(' ', line.slice(0, 140) + (line.length > 140 ? '…' : ''))
    }
    if (mediaUploads.length > 0) {
      console.log('\n[DRY RUN] R2 uploads planned:')
      for (const m of mediaUploads) {
        console.log(`  ${m.localPath} -> r2://${bucketName}/${m.r2Key} (${m.contentType}, ${m.size} B)`)
      }
    }
    return
  }

  // 6. Apply D1 schema migration
  if (!opts.skipMigrations) {
    console.log('\nApplying D1 migrations…')
    runWrangler(['d1', 'migrations', 'apply', dbName, modeFlag], webDir)
  }

  // 7. Execute SQL batch via wrangler d1 execute
  if (sqlLines.length > 0) {
    const tmpSql = path.join(os.tmpdir(), `sagarkandel-migrate-${Date.now()}.sql`)
    await fs.writeFile(tmpSql, sqlLines.join('\n') + '\n', 'utf8')
    try {
      console.log(`\nExecuting ${sqlLines.length} SQL statements against D1 "${dbName}"…`)
      runWrangler(['d1', 'execute', dbName, modeFlag, '--file', tmpSql], webDir)
    } finally {
      await fs.rm(tmpSql, { force: true })
    }
  }

  // 8. Upload media files to R2 via wrangler r2 object put
  for (const m of mediaUploads) {
    console.log(`Uploading to R2: ${bucketName}/${m.r2Key} (${m.contentType})`)
    runWrangler(
      [
        'r2',
        'object',
        'put',
        `${bucketName}/${m.r2Key}`,
        '--file',
        m.localPath,
        '--content-type',
        m.contentType,
        '--cache-control',
        'public, max-age=31536000, immutable',
        modeFlag,
      ],
      webDir
    )
  }

  console.log('\nMigration completed successfully!')
}

main().catch((err) => {
  console.error('\nMigration failed:', err)
  process.exit(1)
})
