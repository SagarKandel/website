import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { store } from '../db/store'
import { authMiddleware } from '../middleware/auth'

const router = Router()

const settingEntrySchema = z.object({
  key: z.string().trim().min(1).max(100).regex(/^[a-z0-9_]+$/),
  value: z.string().max(10000),
})

const settingsPayloadSchema = z.union([
  z.array(settingEntrySchema).max(200),
  z
    .record(z.string().trim().min(1).max(100).regex(/^[a-z0-9_]+$/), z.string().max(10000))
    .transform((obj) => Object.entries(obj).map(([key, value]) => ({ key, value }))),
])

// GET /settings — public
router.get('/', async (_req: Request, res: Response) => {
  try {
    const doc = await store.getCms()
    res.setHeader('Cache-Control', 'no-store')
    res.json(doc.settings)
  } catch (err) {
    console.error('Settings GET error:', err)
    res.status(500).json({ error: 'Failed to load settings' })
  }
})

// PUT /settings — admin only
router.put('/', authMiddleware, async (req: Request, res: Response) => {
  const parsed = settingsPayloadSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid settings payload', details: parsed.error.flatten() })
  }

  try {
    const doc = await store.getCms()
    for (const { key, value } of parsed.data) {
      doc.settings[key] = value
    }
    await store.saveCms(doc)
    res.json({ ok: true, updated: parsed.data.length })
  } catch (err) {
    console.error('Settings PUT error:', err)
    res.status(500).json({ error: 'Failed to save settings' })
  }
})

export { router as settingsRouter }
