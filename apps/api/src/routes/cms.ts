import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../db/prisma'
import { seedDefaultContent } from '../db/defaults'

const router = Router()

const optionalUrl = z
  .string()
  .trim()
  .url()
  .optional()
  .or(z.literal(''))
  .transform((v) => (v ? v : null))

const optionalStr = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))

// ── Projects ──────────────────────────────────────────────────────────────────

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
  featured: z.boolean().default(false),
  order: z.number().int().default(0),
  published: z.boolean().default(true),
})

router.get('/projects', async (_req: Request, res: Response) => {
  const projects = await prisma.project.findMany({ orderBy: { order: 'asc' } })
  res.json(projects)
})

router.post('/projects', async (req: Request, res: Response) => {
  const parsed = projectSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const project = await prisma.project.create({ data: parsed.data as any })
  res.status(201).json(project)
})

router.put('/projects/:id', async (req: Request, res: Response) => {
  const parsed = projectSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  try {
    const project = await prisma.project.update({ where: { id: req.params.id }, data: parsed.data as any })
    res.json(project)
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

router.delete('/projects/:id', async (req: Request, res: Response) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

// ── Experience ────────────────────────────────────────────────────────────────

const expSchema = z.object({
  company: z.string().trim().min(1).max(160),
  role: z.string().trim().min(1).max(160),
  location: optionalStr,
  startDate: z.string().trim().min(1).max(60),
  endDate: optionalStr,
  description: z.string().trim().min(1).max(6000),
  tech: z.array(z.string().trim().min(1)).max(30).default([]),
  order: z.number().int().default(0),
})

router.get('/experience', async (_req: Request, res: Response) => {
  const items = await prisma.experience.findMany({ orderBy: { order: 'asc' } })
  res.json(items)
})

router.post('/experience', async (req: Request, res: Response) => {
  const parsed = expSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const item = await prisma.experience.create({ data: parsed.data as any })
  res.status(201).json(item)
})

router.put('/experience/:id', async (req: Request, res: Response) => {
  const parsed = expSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  try {
    const item = await prisma.experience.update({ where: { id: req.params.id }, data: parsed.data as any })
    res.json(item)
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

router.delete('/experience/:id', async (req: Request, res: Response) => {
  try {
    await prisma.experience.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

// ── Skills ────────────────────────────────────────────────────────────────────

const skillSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(100),
  level: z.number().int().min(0).max(100).default(80),
  order: z.number().int().default(0),
})

router.get('/skills', async (_req: Request, res: Response) => {
  const skills = await prisma.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] })
  res.json(skills)
})

router.post('/skills', async (req: Request, res: Response) => {
  const parsed = skillSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const skill = await prisma.skill.create({ data: parsed.data as any })
  res.status(201).json(skill)
})

router.put('/skills/:id', async (req: Request, res: Response) => {
  const parsed = skillSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  try {
    const skill = await prisma.skill.update({ where: { id: req.params.id }, data: parsed.data as any })
    res.json(skill)
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

router.delete('/skills/:id', async (req: Request, res: Response) => {
  try {
    await prisma.skill.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

// ── Certifications & Honors ───────────────────────────────────────────────────

const certSchema = z.object({
  name: z.string().trim().min(1).max(200),
  issuer: z.string().trim().min(1).max(160),
  issuedDate: z.string().trim().min(1).max(60),
  credentialId: optionalStr,
  credentialUrl: optionalUrl,
  category: z.string().trim().min(1).max(60).default('Certification'),
  order: z.number().int().default(0),
})

router.get('/certifications', async (_req: Request, res: Response) => {
  const items = await prisma.certification.findMany({ orderBy: { order: 'asc' } })
  res.json(items)
})

router.post('/certifications', async (req: Request, res: Response) => {
  const parsed = certSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const item = await prisma.certification.create({ data: parsed.data as any })
  res.status(201).json(item)
})

router.put('/certifications/:id', async (req: Request, res: Response) => {
  const parsed = certSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  try {
    const item = await prisma.certification.update({ where: { id: req.params.id }, data: parsed.data as any })
    res.json(item)
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

router.delete('/certifications/:id', async (req: Request, res: Response) => {
  try {
    await prisma.certification.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

// ── Education ─────────────────────────────────────────────────────────────────

const educationSchema = z.object({
  institution: z.string().trim().min(1).max(180),
  degree: z.string().trim().min(1).max(220),
  location: optionalStr,
  startDate: z.string().trim().min(1).max(60),
  endDate: optionalStr,
  details: optionalStr,
  order: z.number().int().default(0),
})

router.get('/education', async (_req: Request, res: Response) => {
  const items = await prisma.education.findMany({ orderBy: { order: 'asc' } })
  res.json(items)
})

router.post('/education', async (req: Request, res: Response) => {
  const parsed = educationSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const item = await prisma.education.create({ data: parsed.data as any })
  res.status(201).json(item)
})

router.put('/education/:id', async (req: Request, res: Response) => {
  const parsed = educationSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  try {
    const item = await prisma.education.update({ where: { id: req.params.id }, data: parsed.data as any })
    res.json(item)
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

router.delete('/education/:id', async (req: Request, res: Response) => {
  try {
    await prisma.education.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch {
    res.status(404).json({ error: 'Not found' })
  }
})

// ── Seed Defaults & Full Backup Export/Import ─────────────────────────────────

router.post('/seed-defaults', async (req: Request, res: Response) => {
  try {
    const force = req.body?.force === true
    await seedDefaultContent(force)
    res.json({ ok: true, force })
  } catch (err) {
    console.error('Seed defaults error:', err)
    res.status(500).json({ error: 'Failed to seed defaults' })
  }
})

router.get('/export', async (_req: Request, res: Response) => {
  const [settings, experience, skills, projects, certifications, education] = await Promise.all([
    prisma.siteSetting.findMany(),
    prisma.experience.findMany({ orderBy: { order: 'asc' } }),
    prisma.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] }),
    prisma.project.findMany({ orderBy: { order: 'asc' } }),
    prisma.certification.findMany({ orderBy: { order: 'asc' } }),
    prisma.education.findMany({ orderBy: { order: 'asc' } }),
  ])

  const settingsMap: Record<string, string> = {}
  settings.forEach((s) => {
    settingsMap[s.key] = s.value
  })

  res.json({
    exportedAt: new Date().toISOString(),
    settings: settingsMap,
    experience,
    skills,
    projects,
    certifications,
    education,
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
    const data = parsed.data
    await prisma.$transaction(async (tx) => {
      if (data.settings) {
        for (const [key, value] of Object.entries(data.settings)) {
          await tx.siteSetting.upsert({
            where: { key },
            update: { value },
            create: { key, value },
          })
        }
      }
      if (data.experience) {
        await tx.experience.deleteMany()
        if (data.experience.length) await tx.experience.createMany({ data: data.experience as any })
      }
      if (data.skills) {
        await tx.skill.deleteMany()
        if (data.skills.length) await tx.skill.createMany({ data: data.skills as any })
      }
      if (data.projects) {
        await tx.project.deleteMany()
        if (data.projects.length) await tx.project.createMany({ data: data.projects as any })
      }
      if (data.certifications) {
        await tx.certification.deleteMany()
        if (data.certifications.length) await tx.certification.createMany({ data: data.certifications as any })
      }
      if (data.education) {
        await tx.education.deleteMany()
        if (data.education.length) await tx.education.createMany({ data: data.education as any })
      }
    })
    res.json({ ok: true })
  } catch (err) {
    console.error('Import error:', err)
    res.status(500).json({ error: 'Failed to import backup' })
  }
})

// ── Public Read-Only Content Router ───────────────────────────────────────────

const publicRouter = Router()

publicRouter.get('/projects', async (_req, res) => {
  const items = await prisma.project.findMany({ where: { published: true }, orderBy: { order: 'asc' } })
  res.json(items)
})

publicRouter.get('/experience', async (_req, res) => {
  const items = await prisma.experience.findMany({ orderBy: { order: 'asc' } })
  res.json(items)
})

publicRouter.get('/skills', async (_req, res) => {
  const items = await prisma.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] })
  res.json(items)
})

publicRouter.get('/certifications', async (_req, res) => {
  const items = await prisma.certification.findMany({ orderBy: { order: 'asc' } })
  res.json(items)
})

publicRouter.get('/education', async (_req, res) => {
  const items = await prisma.education.findMany({ orderBy: { order: 'asc' } })
  res.json(items)
})

// Combined public bundle endpoint so the frontend can hydrate in a single request
publicRouter.get('/all', async (_req, res) => {
  try {
    const [settingsRows, experience, skills, projects, certifications, education] = await Promise.all([
      prisma.siteSetting.findMany(),
      prisma.experience.findMany({ orderBy: { order: 'asc' } }),
      prisma.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] }),
      prisma.project.findMany({ where: { published: true }, orderBy: { order: 'asc' } }),
      prisma.certification.findMany({ orderBy: { order: 'asc' } }),
      prisma.education.findMany({ orderBy: { order: 'asc' } }),
    ])
    const settings: Record<string, string> = {}
    settingsRows.forEach((r) => {
      settings[r.key] = r.value
    })
    res.json({ settings, experience, skills, projects, certifications, education })
  } catch (err) {
    console.error('Content all error:', err)
    res.status(500).json({ error: 'Failed to load site content' })
  }
})

export { router as cmsRouter, publicRouter as contentRouter }
