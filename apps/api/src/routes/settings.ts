import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../db/prisma'
import { authMiddleware } from '../middleware/auth'

const router = Router()

const settingsPayloadSchema = z.array(
  z.object({
    key: z.string().trim().min(1).max(100).regex(/^[a-z0-9_]+$/),
    value: z.string().max(10000),
  })
).max(200)

// GET /settings — public, returns all settings as { key: value } map
router.get('/', async (_req: Request, res: Response) => {
  try {
    const rows = await prisma.siteSetting.findMany()
    const map: Record<string, string> = {}
    rows.forEach((r) => {
      map[r.key] = r.value
    })
    res.json(map)
  } catch (err) {
    console.error('Settings GET error:', err)
    res.status(500).json({ error: 'Failed to load settings' })
  }
})

// PUT /settings — admin only, body: { key: string, value: string }[]
router.put('/', authMiddleware, async (req: Request, res: Response) => {
  const parsed = settingsPayloadSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid settings payload', details: parsed.error.flatten() })
  }

  try {
    await prisma.$transaction(
      parsed.data.map(({ key, value }) =>
        prisma.siteSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        })
      )
    )
    res.json({ ok: true, updated: parsed.data.length })
  } catch (err) {
    console.error('Settings PUT error:', err)
    res.status(500).json({ error: 'Failed to save settings' })
  }
})

export { router as settingsRouter }
