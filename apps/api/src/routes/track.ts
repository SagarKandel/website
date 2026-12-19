import { Router, Request, Response } from 'express'
import geoip from 'geoip-lite'
import { z } from 'zod'
import { prisma } from '../db/prisma'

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

function getIP(req: Request): string {
  return (
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    ''
  )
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
    const ip = getIP(req)
    const geo = geoip.lookup(ip)
    const ua = (parsed.data.userAgent || req.headers['user-agent'] || '').slice(0, 500)

    await prisma.pageView.create({
      data: {
        page: parsed.data.page || '/',
        referrer: parsed.data.referrer || null,
        userAgent: ua || null,
        ip: ip || null,
        country: geo?.country || null,
        city: geo?.city || null,
        device: parseDevice(ua),
        browser: parseBrowser(ua),
        os: parseOS(ua),
        screenResolution: parsed.data.screenResolution || null,
        language: parsed.data.language || null,
        sessionId: parsed.data.sessionId || null,
      },
    })

    res.status(201).json({ ok: true })
  } catch (err) {
    console.error('Track pageview error:', err)
    res.status(500).json({ error: 'Failed to track' })
  }
})

// POST /track/heartbeat — keep session alive for realtime tracking
router.post('/heartbeat', async (req: Request, res: Response) => {
  const parsed = heartbeatSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: 'sessionId required' })

  try {
    const ip = getIP(req)
    const geo = geoip.lookup(ip)
    const ua = (req.headers['user-agent'] || '').slice(0, 500)

    await prisma.activeSession.upsert({
      where: { sessionId: parsed.data.sessionId },
      update: { lastSeen: new Date(), page: parsed.data.page || '/' },
      create: {
        sessionId: parsed.data.sessionId,
        page: parsed.data.page || '/',
        country: geo?.country || null,
        device: parseDevice(ua),
      },
    })

    res.json({ ok: true })
  } catch {
    res.status(500).json({ error: 'Failed to track heartbeat' })
  }
})

// POST /track/resume-download
router.post('/resume-download', async (req: Request, res: Response) => {
  try {
    const ip = getIP(req)
    const geo = geoip.lookup(ip)

    await prisma.resumeDownload.create({
      data: {
        ip: ip || null,
        country: geo?.country || null,
        referrer: (req.headers.referer || '').slice(0, 500) || null,
        userAgent: (req.headers['user-agent'] || '').slice(0, 500) || null,
      },
    })

    res.status(201).json({ ok: true })
  } catch (err) {
    console.error('Track resume error:', err)
    res.status(500).json({ error: 'Failed to track' })
  }
})

export { router as trackRouter }
