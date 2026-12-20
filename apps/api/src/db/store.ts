import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { del, get, put, BlobNotFoundError } from '@vercel/blob'
import { env } from '../config/env'
import {
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILLS,
} from './defaults'

// ── Record Types ──────────────────────────────────────────────────────────────

export interface AdminRecord {
  id: string
  email: string
  passwordHash: string
  createdAt: string
  lastLoginAt: string | null
}

export interface ExperienceRecord {
  id: string
  company: string
  role: string
  location: string | null
  startDate: string
  endDate: string | null
  description: string
  tech: string[]
  logoUrl?: string | null
  order: number
  createdAt: string
  updatedAt: string
}

export interface SkillRecord {
  id: string
  name: string
  category: string
  level: number
  order: number
  createdAt: string
  updatedAt: string
}

export interface ProjectRecord {
  id: string
  title: string
  category: string
  description: string
  longDesc: string | null
  metrics: string | null
  tech: string[]
  github: string | null
  demo: string | null
  image: string | null
  logoUrl?: string | null
  featured: boolean
  order: number
  published: boolean
  createdAt: string
  updatedAt: string
}

export interface CertificationRecord {
  id: string
  name: string
  issuer: string
  issuedDate: string
  credentialId: string | null
  credentialUrl: string | null
  logoUrl?: string | null
  category: string
  order: number
  createdAt: string
  updatedAt: string
}

export interface EducationRecord {
  id: string
  institution: string
  degree: string
  location: string | null
  startDate: string
  endDate: string | null
  details: string | null
  logoUrl?: string | null
  order: number
  createdAt: string
  updatedAt: string
}

export interface MediaAssetRecord {
  id: string
  filename: string
  alt: string
  folder: 'logos' | 'photos' | 'documents' | 'general'
  contentType: string
  size: number
  url: string
  createdAt: string
}

export interface LeadRecord {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED'
  notes: string | null
  ip: string | null
  country: string | null
  createdAt: string
  updatedAt: string
}

export interface PageViewRecord {
  id: string
  page: string
  referrer: string | null
  country: string | null
  city: string | null
  device: string
  browser: string
  os: string
  screenResolution: string | null
  language: string | null
  sessionId: string | null
  createdAt: string
}

export interface ResumeDownloadRecord {
  id: string
  country: string | null
  referrer: string | null
  createdAt: string
}

export interface ActiveSessionRecord {
  sessionId: string
  page: string
  lastSeen: string
  country: string | null
  device: string | null
}

export interface CmsDocument {
  settings: Record<string, string>
  experience: ExperienceRecord[]
  skills: SkillRecord[]
  projects: ProjectRecord[]
  certifications: CertificationRecord[]
  education: EducationRecord[]
  media: MediaAssetRecord[]
}

export interface AuthDocument {
  admins: AdminRecord[]
}

export interface LeadsDocument {
  leads: LeadRecord[]
}

export interface AnalyticsDocument {
  pageViews: PageViewRecord[]
  resumeDownloads: ResumeDownloadRecord[]
  activeSessions: Record<string, ActiveSessionRecord>
}

// ── Encryption Helpers (AES-256-GCM for sensitive auth & leads blobs) ─────────

function getEncryptionKey(): Buffer {
  const source = process.env.DATA_ENCRYPTION_KEY?.trim() || env.jwtSecret
  return crypto.createHash('sha256').update(`sk-store-v1:${source}`).digest()
}

function encryptJson(data: unknown): string {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv)
  const plain = Buffer.from(JSON.stringify(data), 'utf8')
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()])
  const tag = cipher.getAuthTag()
  return JSON.stringify({
    v: 1,
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    data: encrypted.toString('base64'),
  })
}

function decryptJson<T>(raw: string): T {
  const parsed = JSON.parse(raw)
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    Buffer.from(parsed.iv, 'base64')
  )
  decipher.setAuthTag(Buffer.from(parsed.tag, 'base64'))
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(parsed.data, 'base64')),
    decipher.final(),
  ])
  return JSON.parse(decrypted.toString('utf8')) as T
}

// ── Low-level Private Blob / Local File Persistence ───────────────────────────

const useVercelBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim())
const localDir = path.join(process.cwd(), '.local-data')

async function streamToBuffer(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (value) chunks.push(value)
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c)))
}

async function streamToText(stream: ReadableStream<Uint8Array>): Promise<string> {
  return (await streamToBuffer(stream)).toString('utf8')
}

async function readBinary(blobPath: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  if (useVercelBlob) {
    try {
      const result = await get(blobPath, { access: 'private', useCache: false })
      if (!result || result.statusCode !== 200 || !result.stream) return null
      const buffer = await streamToBuffer(result.stream)
      return { buffer, contentType: result.blob.contentType || 'application/octet-stream' }
    } catch (err: any) {
      if (err instanceof BlobNotFoundError || err?.name === 'BlobNotFoundError') return null
      throw err
    }
  }
  try {
    const buffer = await fs.readFile(path.join(localDir, blobPath))
    const ct = blobPath.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'
    return { buffer, contentType: ct }
  } catch (err: any) {
    if (err?.code === 'ENOENT') return null
    throw err
  }
}

async function writeBinary(blobPath: string, data: Buffer, contentType: string): Promise<void> {
  if (useVercelBlob) {
    await put(blobPath, data, {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    })
    return
  }
  const fullPath = path.join(localDir, blobPath)
  await fs.mkdir(path.dirname(fullPath), { recursive: true })
  await fs.writeFile(fullPath, data)
}

async function deleteBinary(blobPath: string): Promise<void> {
  if (useVercelBlob) {
    try {
      await del(blobPath)
    } catch {
      // Ignore already-deleted blob errors
    }
    return
  }
  try {
    await fs.unlink(path.join(localDir, blobPath))
  } catch (err: any) {
    if (err?.code !== 'ENOENT') throw err
  }
}

async function readRaw(blobPath: string): Promise<string | null> {
  if (useVercelBlob) {
    try {
      const result = await get(blobPath, { access: 'private', useCache: false })
      if (!result || result.statusCode !== 200 || !result.stream) return null
      return await streamToText(result.stream)
    } catch (err: any) {
      if (err instanceof BlobNotFoundError || err?.name === 'BlobNotFoundError') {
        return null
      }
      throw err
    }
  }

  try {
    return await fs.readFile(path.join(localDir, blobPath), 'utf8')
  } catch (err: any) {
    if (err?.code === 'ENOENT') return null
    throw err
  }
}

async function writeRaw(blobPath: string, content: string): Promise<void> {
  if (useVercelBlob) {
    await put(blobPath, content, {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    })
    return
  }

  const fullPath = path.join(localDir, blobPath)
  await fs.mkdir(path.dirname(fullPath), { recursive: true })
  await fs.writeFile(fullPath, content, 'utf8')
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`
}

// ── Default CMS Builder ───────────────────────────────────────────────────────

export function buildDefaultCms(): CmsDocument {
  const now = new Date().toISOString()
  return {
    settings: { ...DEFAULT_SITE_SETTINGS },
    experience: DEFAULT_EXPERIENCES.map((e, i) => ({
      id: `exp_${i + 1}`,
      company: e.company,
      role: e.role,
      location: e.location ?? null,
      startDate: e.startDate,
      endDate: e.endDate ?? null,
      description: e.description,
      tech: e.tech,
      order: e.order,
      createdAt: now,
      updatedAt: now,
    })),
    skills: DEFAULT_SKILLS.map((s, i) => ({
      id: `sk_${i + 1}`,
      name: s.name,
      category: s.category,
      level: s.level,
      order: s.order,
      createdAt: now,
      updatedAt: now,
    })),
    projects: DEFAULT_PROJECTS.map((p, i) => ({
      id: `proj_${i + 1}`,
      title: p.title,
      category: p.category,
      description: p.description,
      longDesc: p.longDesc ?? null,
      metrics: p.metrics ?? null,
      tech: p.tech,
      github: p.github || null,
      demo: p.demo || null,
      image: null,
      featured: p.featured,
      order: p.order,
      published: p.published,
      createdAt: now,
      updatedAt: now,
    })),
    certifications: DEFAULT_CERTIFICATIONS.map((c, i) => ({
      id: `cert_${i + 1}`,
      name: c.name,
      issuer: c.issuer,
      issuedDate: c.issuedDate,
      credentialId: c.credentialId ?? null,
      credentialUrl: c.credentialUrl || null,
      category: c.category,
      order: c.order,
      createdAt: now,
      updatedAt: now,
    })),
    education: DEFAULT_EDUCATION.map((ed, i) => ({
      id: `edu_${i + 1}`,
      institution: ed.institution,
      degree: ed.degree,
      location: ed.location ?? null,
      startDate: ed.startDate,
      endDate: ed.endDate ?? null,
      details: ed.details ?? null,
      order: ed.order,
      createdAt: now,
      updatedAt: now,
    })),
    media: [],
  }
}

// ── Public Store API ──────────────────────────────────────────────────────────

export const store = {
  driver: useVercelBlob ? 'vercel-blob-private' : 'local-file',

  async getMedia(key: 'resume-pdf' | 'avatar' | 'brand-logo') {
    const blobPath =
      key === 'resume-pdf'
        ? 'media/resume.pdf'
        : key === 'brand-logo'
          ? 'media/brand-logo'
          : 'media/avatar'
    return readBinary(blobPath)
  },

  async saveMedia(key: 'resume-pdf' | 'avatar' | 'brand-logo', data: Buffer, contentType: string) {
    const blobPath =
      key === 'resume-pdf'
        ? 'media/resume.pdf'
        : key === 'brand-logo'
          ? 'media/brand-logo'
          : 'media/avatar'
    await writeBinary(blobPath, data, contentType)
  },

  async getMediaAsset(id: string) {
    return readBinary(`media/library/${id}`)
  },

  async saveMediaAsset(id: string, data: Buffer, contentType: string) {
    await writeBinary(`media/library/${id}`, data, contentType)
  },

  async deleteMediaAsset(id: string) {
    await deleteBinary(`media/library/${id}`)
  },

  async ping(): Promise<boolean> {
    await readRaw('db/cms.json')
    return true
  },

  async getCms(): Promise<CmsDocument> {
    const raw = await readRaw('db/cms.json')
    if (!raw) {
      const initial = buildDefaultCms()
      await writeRaw('db/cms.json', JSON.stringify(initial))
      return initial
    }
    const doc = JSON.parse(raw) as Partial<CmsDocument>
    const defaults = buildDefaultCms()
    return {
      settings: { ...defaults.settings, ...(doc.settings || {}) },
      experience: Array.isArray(doc.experience) ? doc.experience : defaults.experience,
      skills: Array.isArray(doc.skills) ? doc.skills : defaults.skills,
      projects: Array.isArray(doc.projects) ? doc.projects : defaults.projects,
      certifications: Array.isArray(doc.certifications) ? doc.certifications : defaults.certifications,
      education: Array.isArray(doc.education) ? doc.education : defaults.education,
      media: Array.isArray(doc.media) ? doc.media : [],
    }
  },

  async saveCms(doc: CmsDocument): Promise<void> {
    await writeRaw('db/cms.json', JSON.stringify(doc))
  },

  async seedDefaults(force = false): Promise<CmsDocument> {
    const defaults = buildDefaultCms()
    if (force) {
      await this.saveCms(defaults)
      return defaults
    }
    const existing = await this.getCms()
    const merged: CmsDocument = {
      settings: { ...defaults.settings, ...existing.settings },
      experience: existing.experience.length ? existing.experience : defaults.experience,
      skills: existing.skills.length ? existing.skills : defaults.skills,
      projects: existing.projects.length ? existing.projects : defaults.projects,
      certifications: existing.certifications.length ? existing.certifications : defaults.certifications,
      education: existing.education.length ? existing.education : defaults.education,
      media: Array.isArray(existing.media) ? existing.media : [],
    }
    await this.saveCms(merged)
    return merged
  },

  async getAuth(): Promise<AuthDocument> {
    const raw = await readRaw('db/auth.enc')
    if (!raw) return { admins: [] }
    return decryptJson<AuthDocument>(raw)
  },

  async saveAuth(doc: AuthDocument): Promise<void> {
    await writeRaw('db/auth.enc', encryptJson(doc))
  },

  async getLeads(): Promise<LeadsDocument> {
    const raw = await readRaw('db/leads.enc')
    if (!raw) return { leads: [] }
    return decryptJson<LeadsDocument>(raw)
  },

  async saveLeads(doc: LeadsDocument): Promise<void> {
    await writeRaw('db/leads.enc', encryptJson(doc))
  },

  async getAnalytics(): Promise<AnalyticsDocument> {
    const raw = await readRaw('db/analytics.json')
    if (!raw) {
      return { pageViews: [], resumeDownloads: [], activeSessions: {} }
    }
    const parsed = JSON.parse(raw) as Partial<AnalyticsDocument>
    return {
      pageViews: Array.isArray(parsed.pageViews) ? parsed.pageViews : [],
      resumeDownloads: Array.isArray(parsed.resumeDownloads) ? parsed.resumeDownloads : [],
      activeSessions: parsed.activeSessions && typeof parsed.activeSessions === 'object' ? parsed.activeSessions : {},
    }
  },

  async saveAnalytics(doc: AnalyticsDocument): Promise<void> {
    // Keep bounded history so serverless reads/writes stay fast
    const tenMinAgo = Date.now() - 10 * 60 * 1000
    const activeSessions: Record<string, ActiveSessionRecord> = {}
    for (const [k, v] of Object.entries(doc.activeSessions)) {
      if (new Date(v.lastSeen).getTime() >= tenMinAgo) {
        activeSessions[k] = v
      }
    }
    const trimmed: AnalyticsDocument = {
      pageViews: doc.pageViews.slice(-10_000),
      resumeDownloads: doc.resumeDownloads.slice(-5_000),
      activeSessions,
    }
    await writeRaw('db/analytics.json', JSON.stringify(trimmed))
  },
}
