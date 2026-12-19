import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { newId, store } from '../db/store'

const router = Router()

const pageviewSchema = z.object({
  page: z.string().trim().max(300).default('/'),
  referrer: z.string().trim().max(500).nullable().optional(),
  userAgent: z.string().max(500).optional(),
  screenResolution: z.string().max(40).nullable().optional(),
  language: z.string().max(40).nullable().optional(),
  sessionId: z.string().max(120).optional(),
})

const heartbeatSchema = z.object({
  sessionId: z.string().trim().min(4).max(120),
  page: z.string().trim().max(300).default('/'),
})

function getCountry(req: Request): string | null {
  return (
    (req.headers['x-vercel-ip-country'] as string) ||
    (req.headers['cf-ipcountry'] as string) ||
    null
  )
}

function getCity(req: Request): string | null {
  const raw = req.headers['x-vercel-ip-city'] as string | undefined
  if (!raw) return null
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

function parseDevice(ua: string): string {
  if (/tablet|ipad/i.test(ua)) return 'tablet'
  if (/mobile|android|iphone/i.test(ua)) return 'mobile'
  return 'desktop'
}

function parseBrowser(ua: string): string {
  if (/edg/i.test(ua)) return 'Edge'
  if (/opr|opera/i.test(ua)) return 'Opera'
  if (/chrome/i.test(ua)) return 'Chrome'
  if (/firefox/i.test(ua)) return 'Firefox'
  if (/safari/i.test(ua)) return 'Safari'
  return 'Other'
}

function parseOS(ua: string): string {
  if (/windows/i.test(ua)) return 'Windows'
  if (/iphone|ipad/i.test(ua)) return 'iOS'
  if (/macintosh|mac os x/i.test(ua)) return 'macOS'
  if (/android/i.test(ua)) return 'Android'
  if (/linux/i.test(ua)) return 'Linux'
  return 'Other'
}

// POST /track/pageview
router.post('/pageview', async (req: Request, res: Response) => {
  const parsed = pageviewSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload' })

  try {
    const ua = (parsed.data.userAgent || req.headers['user-agent'] || '').slice(0, 500)
    const analytics = await store.getAnalytics()
    analytics.pageViews.push({
      id: newId('pv'),
      page: parsed.data.page || '/',
      referrer: parsed.data.referrer || null,
      country: getCountry(req),
      city: getCity(req),
      device: parseDevice(ua),
      browser: parseBrowser(ua),
      os: parseOS(ua),
      screenResolution: parsed.data.screenResolution || null,
      language: parsed.data.language || null,
      sessionId: parsed.data.sessionId || null,
      createdAt: new Date().toISOString(),
    })
    await store.saveAnalytics(analytics)
    res.status(201).json({ ok: true })
  } catch (err) {
    console.error('Track pageview error:', err)
    res.status(500).json({ error: 'Failed to track' })
  }
})

// POST /track/heartbeat
router.post('/heartbeat', async (req: Request, res: Response) => {
  const parsed = heartbeatSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: 'sessionId required' })

  try {
    const ua = (req.headers['user-agent'] || '').slice(0, 500)
    const analytics = await store.getAnalytics()
    analytics.activeSessions[parsed.data.sessionId] = {
      sessionId: parsed.data.sessionId,
      page: parsed.data.page || '/',
      lastSeen: new Date().toISOString(),
      country: getCountry(req),
      device: parseDevice(ua),
    }
    await store.saveAnalytics(analytics)
    res.json({ ok: true })
  } catch {
    res.status(500).json({ error: 'Failed to track heartbeat' })
  }
})

// POST /track/resume-download
router.post('/resume-download', async (req: Request, res: Response) => {
  try {
    const analytics = await store.getAnalytics()
    analytics.resumeDownloads.push({
      id: newId('res'),
      country: getCountry(req),
      referrer: (req.headers.referer || '').slice(0, 500) || null,
      createdAt: new Date().toISOString(),
    })
    await store.saveAnalytics(analytics)
    res.status(201).json({ ok: true })
  } catch (err) {
    console.error('Track resume error:', err)
    res.status(500).json({ error: 'Failed to track' })
  }
})

export { router as trackRouter }
