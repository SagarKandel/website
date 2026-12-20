import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { newId, store } from '../db/store'
import {
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILLS,
} from '../db/defaults'

const router = Router()

const optionalUrl = z
  .string()
  .trim()
  .url()
  .optional()
  .nullable()
  .or(z.literal(''))
  .transform((v) => (v ? v : null))

const optionalStr = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))

const projectSchema = z.object({
  title: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(80).default('Infrastructure'),
  description: z.string().trim().min(1).max(1000),
  longDesc: optionalStr,
  metrics: optionalStr,
  tech: z.array(z.string().trim().min(1)).max(30).default([]),
  github: optionalUrl,
  demo: optionalUrl,
  image: optionalStr,
  logoUrl: optionalStr,
  featured: z.boolean().default(false),
  order: z.number().int().default(0),
  published: z.boolean().default(true),
})

const expSchema = z.object({
  company: z.string().trim().min(1).max(160),
  role: z.string().trim().min(1).max(160),
  location: optionalStr,
  startDate: z.string().trim().min(1).max(60),
  endDate: optionalStr,
  description: z.string().trim().min(1).max(6000),
  tech: z.array(z.string().trim().min(1)).max(30).default([]),
  logoUrl: optionalStr,
  order: z.number().int().default(0),
})

const skillSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(100),
  level: z.number().int().min(0).max(100).default(80),
  order: z.number().int().default(0),
})

const certSchema = z.object({
  name: z.string().trim().min(1).max(200),
  issuer: z.string().trim().min(1).max(160),
  issuedDate: z.string().trim().min(1).max(60),
  credentialId: optionalStr,
  credentialUrl: optionalUrl,
  logoUrl: optionalStr,
  category: z.string().trim().min(1).max(60).default('Certification'),
  order: z.number().int().default(0),
})

const educationSchema = z.object({
  institution: z.string().trim().min(1).max(180),
  degree: z.string().trim().min(1).max(220),
  location: optionalStr,
  startDate: z.string().trim().min(1).max(60),
  endDate: optionalStr,
  details: optionalStr,
  logoUrl: optionalStr,
  order: z.number().int().default(0),
})

// ── Projects ──────────────────────────────────────────────────────────────────

router.get('/projects', async (_req: Request, res: Response) => {
  const doc = await store.getCms()
  res.json([...doc.projects].sort((a, b) => a.order - b.order))
})

router.post('/projects', async (req: Request, res: Response) => {
  const parsed = projectSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const now = new Date().toISOString()
  const item = { id: newId('proj'), ...parsed.data, createdAt: now, updatedAt: now }
  doc.projects.push(item as any)
  await store.saveCms(doc)
  res.status(201).json(item)
})

router.put('/projects/:id', async (req: Request, res: Response) => {
  const parsed = projectSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const idx = doc.projects.findIndex((p) => p.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  doc.projects[idx] = { ...doc.projects[idx], ...(parsed.data as any), updatedAt: new Date().toISOString() }
  await store.saveCms(doc)
  res.json(doc.projects[idx])
})

router.delete('/projects/:id', async (req: Request, res: Response) => {
  const doc = await store.getCms()
  const before = doc.projects.length
  doc.projects = doc.projects.filter((p) => p.id !== req.params.id)
  if (doc.projects.length === before) return res.status(404).json({ error: 'Not found' })
  await store.saveCms(doc)
  res.json({ ok: true })
})

// ── Experience ────────────────────────────────────────────────────────────────

router.get('/experience', async (_req: Request, res: Response) => {
  const doc = await store.getCms()
  res.json([...doc.experience].sort((a, b) => a.order - b.order))
})

router.post('/experience', async (req: Request, res: Response) => {
  const parsed = expSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const now = new Date().toISOString()
  const item = { id: newId('exp'), ...parsed.data, createdAt: now, updatedAt: now }
  doc.experience.push(item as any)
  await store.saveCms(doc)
  res.status(201).json(item)
})

router.put('/experience/:id', async (req: Request, res: Response) => {
  const parsed = expSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const idx = doc.experience.findIndex((e) => e.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  doc.experience[idx] = { ...doc.experience[idx], ...(parsed.data as any), updatedAt: new Date().toISOString() }
  await store.saveCms(doc)
  res.json(doc.experience[idx])
})

router.delete('/experience/:id', async (req: Request, res: Response) => {
  const doc = await store.getCms()
  const before = doc.experience.length
  doc.experience = doc.experience.filter((e) => e.id !== req.params.id)
  if (doc.experience.length === before) return res.status(404).json({ error: 'Not found' })
  await store.saveCms(doc)
  res.json({ ok: true })
})

// ── Skills ────────────────────────────────────────────────────────────────────

router.get('/skills', async (_req: Request, res: Response) => {
  const doc = await store.getCms()
  res.json(
    [...doc.skills].sort(
      (a, b) => a.category.localeCompare(b.category) || a.order - b.order
    )
  )
})

router.post('/skills', async (req: Request, res: Response) => {
  const parsed = skillSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const now = new Date().toISOString()
  const item = { id: newId('sk'), ...parsed.data, createdAt: now, updatedAt: now }
  doc.skills.push(item as any)
  await store.saveCms(doc)
  res.status(201).json(item)
})

router.put('/skills/:id', async (req: Request, res: Response) => {
  const parsed = skillSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const idx = doc.skills.findIndex((s) => s.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  doc.skills[idx] = { ...doc.skills[idx], ...(parsed.data as any), updatedAt: new Date().toISOString() }
  await store.saveCms(doc)
  res.json(doc.skills[idx])
})

router.delete('/skills/:id', async (req: Request, res: Response) => {
  const doc = await store.getCms()
  const before = doc.skills.length
  doc.skills = doc.skills.filter((s) => s.id !== req.params.id)
  if (doc.skills.length === before) return res.status(404).json({ error: 'Not found' })
  await store.saveCms(doc)
  res.json({ ok: true })
})

// ── Certifications & Honors ───────────────────────────────────────────────────

router.get('/certifications', async (_req: Request, res: Response) => {
  const doc = await store.getCms()
  res.json([...doc.certifications].sort((a, b) => a.order - b.order))
})

router.post('/certifications', async (req: Request, res: Response) => {
  const parsed = certSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const now = new Date().toISOString()
  const item = { id: newId('cert'), ...parsed.data, createdAt: now, updatedAt: now }
  doc.certifications.push(item as any)
  await store.saveCms(doc)
  res.status(201).json(item)
})

router.put('/certifications/:id', async (req: Request, res: Response) => {
  const parsed = certSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const idx = doc.certifications.findIndex((c) => c.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  doc.certifications[idx] = {
    ...doc.certifications[idx],
    ...(parsed.data as any),
    updatedAt: new Date().toISOString(),
  }
  await store.saveCms(doc)
  res.json(doc.certifications[idx])
})

router.delete('/certifications/:id', async (req: Request, res: Response) => {
  const doc = await store.getCms()
  const before = doc.certifications.length
  doc.certifications = doc.certifications.filter((c) => c.id !== req.params.id)
  if (doc.certifications.length === before) return res.status(404).json({ error: 'Not found' })
  await store.saveCms(doc)
  res.json({ ok: true })
})

// ── Education ─────────────────────────────────────────────────────────────────

router.get('/education', async (_req: Request, res: Response) => {
  const doc = await store.getCms()
  res.json([...doc.education].sort((a, b) => a.order - b.order))
})

router.post('/education', async (req: Request, res: Response) => {
  const parsed = educationSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const now = new Date().toISOString()
  const item = { id: newId('edu'), ...parsed.data, createdAt: now, updatedAt: now }
  doc.education.push(item as any)
  await store.saveCms(doc)
  res.status(201).json(item)
})

router.put('/education/:id', async (req: Request, res: Response) => {
  const parsed = educationSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const doc = await store.getCms()
  const idx = doc.education.findIndex((e) => e.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  doc.education[idx] = { ...doc.education[idx], ...(parsed.data as any), updatedAt: new Date().toISOString() }
  await store.saveCms(doc)
  res.json(doc.education[idx])
})

router.delete('/education/:id', async (req: Request, res: Response) => {
  const doc = await store.getCms()
  const before = doc.education.length
  doc.education = doc.education.filter((e) => e.id !== req.params.id)
  if (doc.education.length === before) return res.status(404).json({ error: 'Not found' })
  await store.saveCms(doc)
  res.json({ ok: true })
})

// ── Seed Defaults & Full Backup Export / Import ───────────────────────────────

router.post('/seed-defaults', async (req: Request, res: Response) => {
  try {
    const force = req.body?.force === true
    await store.seedDefaults(force)
    res.json({ ok: true, force })
  } catch (err) {
    console.error('Seed defaults error:', err)
    res.status(500).json({ error: 'Failed to seed defaults' })
  }
})

router.get('/export', async (_req: Request, res: Response) => {
  const doc = await store.getCms()
  res.json({
    exportedAt: new Date().toISOString(),
    ...doc,
  })
})

const importSchema = z.object({
  settings: z.record(z.string(), z.string()).optional(),
  experience: z.array(expSchema).optional(),
  skills: z.array(skillSchema).optional(),
  projects: z.array(projectSchema).optional(),
  certifications: z.array(certSchema).optional(),
  education: z.array(educationSchema).optional(),
})

router.post('/import', async (req: Request, res: Response) => {
  const parsed = importSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  try {
    const doc = await store.getCms()
    const now = new Date().toISOString()
    const data = parsed.data
    if (data.settings) doc.settings = { ...doc.settings, ...data.settings }
    if (data.experience) {
      doc.experience = data.experience.map((e) => ({ id: newId('exp'), ...(e as any), createdAt: now, updatedAt: now }))
    }
    if (data.skills) {
      doc.skills = data.skills.map((s) => ({ id: newId('sk'), ...(s as any), createdAt: now, updatedAt: now }))
    }
    if (data.projects) {
      doc.projects = data.projects.map((p) => ({ id: newId('proj'), ...(p as any), createdAt: now, updatedAt: now }))
    }
    if (data.certifications) {
      doc.certifications = data.certifications.map((c) => ({ id: newId('cert'), ...(c as any), createdAt: now, updatedAt: now }))
    }
    if (data.education) {
      doc.education = data.education.map((e) => ({ id: newId('edu'), ...(e as any), createdAt: now, updatedAt: now }))
    }
    await store.saveCms(doc)
    res.json({ ok: true })
  } catch (err) {
    console.error('Import error:', err)
    res.status(500).json({ error: 'Failed to import backup' })
  }
})

// ── Media Uploads (Resume PDF & Profile Photo) ────────────────────────────────

const mediaUploadSchema = z.object({
  dataBase64: z.string().min(16),
  contentType: z.string().trim().min(3).max(80),
})

router.post('/resume-pdf', async (req: Request, res: Response) => {
  const parsed = mediaUploadSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid PDF payload' })
  if (parsed.data.contentType !== 'application/pdf') {
    return res.status(400).json({ error: 'Only application/pdf files are allowed' })
  }
  try {
    const cleaned = parsed.data.dataBase64.replace(/^data:[^;]+;base64,/, '')
    const buffer = Buffer.from(cleaned, 'base64')
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(413).json({ error: 'PDF must be under 5 MB' })
    }
    if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      return res.status(400).json({ error: 'File does not appear to be a valid PDF' })
    }
    await store.saveMedia('resume-pdf', buffer, 'application/pdf')
    const url = `https://api.sagarkandel.com/content/resume.pdf?v=${Date.now()}`
    const doc = await store.getCms()
    doc.settings.resume_url = url
    await store.saveCms(doc)
    res.json({ ok: true, url, size: buffer.length })
  } catch (err) {
    console.error('Resume upload error:', err)
    res.status(500).json({ error: 'Failed to upload resume PDF' })
  }
})

router.post('/avatar', async (req: Request, res: Response) => {
  const parsed = mediaUploadSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid image payload' })
  const allowed = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowed.includes(parsed.data.contentType)) {
    return res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are allowed' })
  }
  try {
    const cleaned = parsed.data.dataBase64.replace(/^data:[^;]+;base64,/, '')
    const buffer = Buffer.from(cleaned, 'base64')
    if (buffer.length > 3 * 1024 * 1024) {
      return res.status(413).json({ error: 'Image must be under 3 MB' })
    }
    await store.saveMedia('avatar', buffer, parsed.data.contentType)
    const url = `https://api.sagarkandel.com/content/avatar?v=${Date.now()}`
    const doc = await store.getCms()
    doc.settings.profile_photo_url = url
    await store.saveCms(doc)
    res.json({ ok: true, url, size: buffer.length })
  } catch (err) {
    console.error('Avatar upload error:', err)
    res.status(500).json({ error: 'Failed to upload profile photo' })
  }
})

router.post('/brand-logo', async (req: Request, res: Response) => {
  const parsed = mediaUploadSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid logo payload' })
  const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon']
  if (!allowed.includes(parsed.data.contentType)) {
    return res.status(400).json({ error: 'Only PNG, SVG, WebP, JPEG, or ICO logos are allowed' })
  }
  try {
    const cleaned = parsed.data.dataBase64.replace(/^data:[^;]+;base64,/, '')
    let buffer = Buffer.from(cleaned, 'base64')
    if (buffer.length > 2 * 1024 * 1024) {
      return res.status(413).json({ error: 'Brand logo must be under 2 MB' })
    }
    if (parsed.data.contentType === 'image/svg+xml') {
      const svgText = buffer.toString('utf8')
      if (!svgText.toLowerCase().includes('<svg')) {
        return res.status(400).json({ error: 'File does not appear to be a valid SVG' })
      }
      const sanitized = svgText
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
        .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/javascript:/gi, '')
      buffer = Buffer.from(sanitized, 'utf8')
    }
    await store.saveMedia('brand-logo', buffer, parsed.data.contentType)
    const url = `https://api.sagarkandel.com/content/brand-logo?v=${Date.now()}`
    const doc = await store.getCms()
    doc.settings.brand_logo_url = url
    await store.saveCms(doc)
    res.json({ ok: true, url, size: buffer.length })
  } catch (err) {
    console.error('Brand logo upload error:', err)
    res.status(500).json({ error: 'Failed to upload brand logo' })
  }
})

router.delete('/brand-logo', async (_req: Request, res: Response) => {
  try {
    const doc = await store.getCms()
    doc.settings.brand_logo_url = ''
    await store.saveCms(doc)
    res.json({ ok: true })
  } catch (err) {
    console.error('Brand logo reset error:', err)
    res.status(500).json({ error: 'Failed to reset brand logo' })
  }
})

// ── WordPress-Style Media Library ─────────────────────────────────────────────

const MEDIA_ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'image/gif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'application/pdf',
])

const mediaLibraryUploadSchema = z.object({
  dataBase64: z.string().min(16),
  contentType: z.string().trim().min(3).max(80),
  filename: z.string().trim().min(1).max(180),
  alt: z.string().trim().max(240).optional().default(''),
  folder: z.enum(['logos', 'photos', 'documents', 'general']).optional().default('general'),
})

const mediaLibraryUpdateSchema = z.object({
  filename: z.string().trim().min(1).max(180).optional(),
  alt: z.string().trim().max(240).optional(),
  folder: z.enum(['logos', 'photos', 'documents', 'general']).optional(),
})

function sanitizeSvgBuffer(buffer: Buffer): Buffer | null {
  const svgText = buffer.toString('utf8')
  if (!svgText.toLowerCase().includes('<svg')) return null
  const sanitized = svgText
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
  return Buffer.from(sanitized, 'utf8')
}

router.get('/media', async (req: Request, res: Response) => {
  const doc = await store.getCms()
  const folder = typeof req.query.folder === 'string' ? req.query.folder : ''
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : ''
  let list = [...(doc.media || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
  if (folder && folder !== 'all') {
    list = list.filter((m) => m.folder === folder)
  }
  if (q) {
    list = list.filter(
      (m) => m.filename.toLowerCase().includes(q) || (m.alt || '').toLowerCase().includes(q)
    )
  }
  res.json(list)
})

router.post('/media', async (req: Request, res: Response) => {
  const parsed = mediaLibraryUploadSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid media upload payload' })
  }
  const { dataBase64, contentType, filename, alt, folder } = parsed.data
  if (!MEDIA_ALLOWED_TYPES.has(contentType)) {
    return res.status(400).json({
      error: 'Unsupported file type. Allowed: PNG, SVG, WebP, JPG, GIF, ICO, or PDF.',
    })
  }
  try {
    const cleaned = dataBase64.replace(/^data:[^;]+;base64,/, '')
    let buffer: Buffer = Buffer.from(cleaned, 'base64')
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(413).json({ error: 'File must be under 5 MB' })
    }
    if (contentType === 'application/pdf' && buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      return res.status(400).json({ error: 'File does not appear to be a valid PDF' })
    }
    if (contentType === 'image/svg+xml') {
      const safeBuf = sanitizeSvgBuffer(buffer)
      if (!safeBuf) return res.status(400).json({ error: 'File does not appear to be a valid SVG' })
      buffer = safeBuf
    }

    const id = newId('med')
    const safeFilename = filename.replace(/[/\\<>:"|?*\0]+/g, '_').slice(0, 160)
    await store.saveMediaAsset(id, buffer, contentType)

    const record = {
      id,
      filename: safeFilename,
      alt: alt || safeFilename.replace(/\.[^.]+$/, ''),
      folder,
      contentType,
      size: buffer.length,
      url: `https://api.sagarkandel.com/content/media/${id}`,
      createdAt: new Date().toISOString(),
    }

    const doc = await store.getCms()
    doc.media = [record, ...(doc.media || [])]
    await store.saveCms(doc)
    res.status(201).json(record)
  } catch (err) {
    console.error('Media library upload error:', err)
    res.status(500).json({ error: 'Failed to upload media asset' })
  }
})

router.patch('/media/:id', async (req: Request, res: Response) => {
  const parsed = mediaLibraryUpdateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid media metadata' })
  const doc = await store.getCms()
  const idx = (doc.media || []).findIndex((m) => m.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Media item not found' })
  doc.media[idx] = {
    ...doc.media[idx],
    ...(parsed.data.filename !== undefined ? { filename: parsed.data.filename } : {}),
    ...(parsed.data.alt !== undefined ? { alt: parsed.data.alt } : {}),
    ...(parsed.data.folder !== undefined ? { folder: parsed.data.folder } : {}),
  }
  await store.saveCms(doc)
  res.json(doc.media[idx])
})

router.delete('/media/:id', async (req: Request, res: Response) => {
  const doc = await store.getCms()
  const existing = (doc.media || []).find((m) => m.id === req.params.id)
  if (!existing) return res.status(404).json({ error: 'Media item not found' })
  doc.media = doc.media.filter((m) => m.id !== req.params.id)
  await store.saveCms(doc)
  await store.deleteMediaAsset(existing.id)
  res.json({ ok: true })
})

// ── Public Read-Only Content Router ───────────────────────────────────────────

const publicRouter = Router()

publicRouter.get('/media/:id', async (req, res) => {
  const id = req.params.id
  if (!/^med_[a-f0-9]+$/i.test(id)) {
    return res.status(400).json({ error: 'Invalid media ID' })
  }
  try {
    const doc = await store.getCms()
    const meta = (doc.media || []).find((m) => m.id === id)
    if (!meta) return res.status(404).json({ error: 'Media not found' })
    const binary = await store.getMediaAsset(id)
    if (!binary) return res.status(404).json({ error: 'Media binary not found' })
    res.setHeader('Content-Type', meta.contentType || binary.contentType)
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (meta.contentType === 'image/svg+xml') {
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox")
    } else if (meta.contentType === 'application/pdf') {
      res.setHeader('Content-Disposition', `inline; filename="${meta.filename.replace(/"/g, '')}"`)
    }
    res.send(binary.buffer)
  } catch {
    res.status(500).json({ error: 'Failed to load media asset' })
  }
})

publicRouter.get('/resume.pdf', async (_req, res) => {
  try {
    const media = await store.getMedia('resume-pdf')
    if (!media) return res.status(404).json({ error: 'No custom resume uploaded yet' })
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', 'inline; filename="Sagar_Kandel_Resume.pdf"')
    res.setHeader('Cache-Control', 'public, max-age=300')
    res.send(media.buffer)
  } catch {
    res.status(500).json({ error: 'Failed to load resume' })
  }
})

publicRouter.get('/avatar', async (_req, res) => {
  try {
    const media = await store.getMedia('avatar')
    if (!media) return res.status(404).json({ error: 'No custom avatar uploaded yet' })
    res.setHeader('Content-Type', media.contentType)
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    res.send(media.buffer)
  } catch {
    res.status(500).json({ error: 'Failed to load avatar' })
  }
})

publicRouter.get('/brand-logo', async (_req, res) => {
  try {
    const media = await store.getMedia('brand-logo')
    if (!media) return res.status(404).json({ error: 'No custom brand logo uploaded yet' })
    res.setHeader('Content-Type', media.contentType)
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (media.contentType === 'image/svg+xml') {
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox")
    }
    res.send(media.buffer)
  } catch {
    res.status(500).json({ error: 'Failed to load brand logo' })
  }
})

publicRouter.get('/projects', async (_req, res) => {
  const doc = await store.getCms()
  res.json([...doc.projects].filter((p) => p.published).sort((a, b) => a.order - b.order))
})

publicRouter.get('/experience', async (_req, res) => {
  const doc = await store.getCms()
  res.json([...doc.experience].sort((a, b) => a.order - b.order))
})

publicRouter.get('/skills', async (_req, res) => {
  const doc = await store.getCms()
  res.json([...doc.skills].sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order))
})

publicRouter.get('/certifications', async (_req, res) => {
  const doc = await store.getCms()
  res.json([...doc.certifications].sort((a, b) => a.order - b.order))
})

publicRouter.get('/education', async (_req, res) => {
  const doc = await store.getCms()
  res.json([...doc.education].sort((a, b) => a.order - b.order))
})

publicRouter.get('/all', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  try {
    const doc = await store.getCms()
    res.json({
      settings: doc.settings,
      experience: [...doc.experience].sort((a, b) => a.order - b.order),
      skills: [...doc.skills].sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order),
      projects: [...doc.projects].filter((p) => p.published).sort((a, b) => a.order - b.order),
      certifications: [...doc.certifications].sort((a, b) => a.order - b.order),
      education: [...doc.education].sort((a, b) => a.order - b.order),
    })
  } catch (err) {
    console.error('Content all degraded fallback:', err)
    res.json({
      degraded: true,
      settings: DEFAULT_SITE_SETTINGS,
      experience: DEFAULT_EXPERIENCES.map((e, i) => ({ id: `exp-${i}`, ...e })),
      skills: DEFAULT_SKILLS.map((s, i) => ({ id: `sk-${i}`, ...s })),
      projects: DEFAULT_PROJECTS.map((p, i) => ({ id: `proj-${i}`, ...p })),
      certifications: DEFAULT_CERTIFICATIONS.map((c, i) => ({ id: `cert-${i}`, ...c })),
      education: DEFAULT_EDUCATION.map((e, i) => ({ id: `edu-${i}`, ...e })),
    })
  }
})

export { router as cmsRouter, publicRouter as contentRouter }
