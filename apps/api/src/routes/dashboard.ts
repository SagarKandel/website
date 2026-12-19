import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { store } from '../db/store'

const router = Router()

const updateLeadSchema = z.object({
  status: z.enum(['NEW', 'READ', 'REPLIED', 'ARCHIVED']).optional(),
  notes: z.string().max(4000).nullable().optional(),
})

function countBy<T>(items: T[], keyFn: (item: T) => string | null | undefined) {
  const map: Record<string, number> = {}
  for (const item of items) {
    const k = keyFn(item)
    if (!k) continue
    map[k] = (map[k] || 0) + 1
  }
  return Object.entries(map).sort((a, b) => b[1] - a[1])
}

// GET /dashboard/stats
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const [analytics, leadsDoc] = await Promise.all([store.getAnalytics(), store.getLeads()])
    const now = new Date()
    const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const weekAgoMs = todayMs - 7 * 86_400_000
    const monthAgoMs = todayMs - 30 * 86_400_000

    const views = analytics.pageViews
    const downloads = analytics.resumeDownloads

    res.json({
      pageViews: {
        total: views.length,
        today: views.filter((v) => new Date(v.createdAt).getTime() >= todayMs).length,
        week: views.filter((v) => new Date(v.createdAt).getTime() >= weekAgoMs).length,
        month: views.filter((v) => new Date(v.createdAt).getTime() >= monthAgoMs).length,
      },
      leads: {
        total: leadsDoc.leads.length,
        new: leadsDoc.leads.filter((l) => l.status === 'NEW').length,
      },
      resumeDownloads: {
        total: downloads.length,
        month: downloads.filter((d) => new Date(d.createdAt).getTime() >= monthAgoMs).length,
      },
    })
  } catch (err) {
    console.error('Stats error:', err)
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

// GET /dashboard/views-over-time
router.get('/views-over-time', async (_req: Request, res: Response) => {
  try {
    const analytics = await store.getAnalytics()
    const days = 30
    const byDay: Record<string, number> = {}
    for (const v of analytics.pageViews) {
      const day = v.createdAt.slice(0, 10)
      byDay[day] = (byDay[day] || 0) + 1
    }

    const result = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      result.push({ date: key, views: byDay[key] || 0 })
    }
    res.json(result)
  } catch {
    res.status(500).json({ error: 'Failed to fetch views' })
  }
})

// GET /dashboard/geo
router.get('/geo', async (_req: Request, res: Response) => {
  try {
    const analytics = await store.getAnalytics()
    const top = countBy(analytics.pageViews, (v) => v.country).slice(0, 10)
    res.json(top.map(([country, count]) => ({ country, count })))
  } catch {
    res.status(500).json({ error: 'Failed to fetch geo' })
  }
})

// GET /dashboard/devices
router.get('/devices', async (_req: Request, res: Response) => {
  try {
    const analytics = await store.getAnalytics()
    const top = countBy(analytics.pageViews, (v) => v.device || 'unknown')
    res.json(top.map(([device, count]) => ({ device, count })))
  } catch {
    res.status(500).json({ error: 'Failed to fetch devices' })
  }
})

// GET /dashboard/leads
router.get('/leads', async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = 25
    const statusParam = req.query.status as string | undefined
    const validStatuses = ['NEW', 'READ', 'REPLIED', 'ARCHIVED']
    const leadsDoc = await store.getLeads()

    const filtered =
      statusParam && validStatuses.includes(statusParam)
        ? leadsDoc.leads.filter((l) => l.status === statusParam)
        : leadsDoc.leads

    const sorted = [...filtered].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    const start = (page - 1) * limit
    res.json({
      leads: sorted.slice(start, start + limit),
      total: sorted.length,
      page,
      pages: Math.ceil(sorted.length / limit),
    })
  } catch {
    res.status(500).json({ error: 'Failed to fetch leads' })
  }
})

// PATCH /dashboard/leads/:id
router.patch('/leads/:id', async (req: Request, res: Response) => {
  const parsed = updateLeadSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  try {
    const doc = await store.getLeads()
    const idx = doc.leads.findIndex((l) => l.id === req.params.id)
    if (idx === -1) return res.status(404).json({ error: 'Lead not found' })
    doc.leads[idx] = {
      ...doc.leads[idx],
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      updatedAt: new Date().toISOString(),
    }
    await store.saveLeads(doc)
    res.json(doc.leads[idx])
  } catch {
    res.status(500).json({ error: 'Failed to update lead' })
  }
})

// DELETE /dashboard/leads/:id
router.delete('/leads/:id', async (req: Request, res: Response) => {
  try {
    const doc = await store.getLeads()
    const before = doc.leads.length
    doc.leads = doc.leads.filter((l) => l.id !== req.params.id)
    if (doc.leads.length === before) return res.status(404).json({ error: 'Lead not found' })
    await store.saveLeads(doc)
    res.json({ ok: true })
  } catch {
    res.status(500).json({ error: 'Failed to delete lead' })
  }
})

// GET /dashboard/referrers
router.get('/referrers', async (_req: Request, res: Response) => {
  try {
    const analytics = await store.getAnalytics()
    const top = countBy(analytics.pageViews, (v) => v.referrer).slice(0, 10)
    res.json(top.map(([referrer, count]) => ({ referrer, count })))
  } catch {
    res.status(500).json({ error: 'Failed to fetch referrers' })
  }
})

// GET /dashboard/browsers
router.get('/browsers', async (_req: Request, res: Response) => {
  try {
    const analytics = await store.getAnalytics()
    const top = countBy(analytics.pageViews, (v) => v.browser || 'Unknown')
    res.json(top.map(([browser, count]) => ({ browser, count })))
  } catch {
    res.status(500).json({ error: 'Failed to fetch browsers' })
  }
})

// GET /dashboard/pages
router.get('/pages', async (_req: Request, res: Response) => {
  try {
    const analytics = await store.getAnalytics()
    const monthAgoMs = Date.now() - 30 * 86_400_000
    const totalByPage = countBy(analytics.pageViews, (v) => v.page).slice(0, 15)
    const monthByPage = Object.fromEntries(
      countBy(
        analytics.pageViews.filter((v) => new Date(v.createdAt).getTime() >= monthAgoMs),
        (v) => v.page
      )
    )
    res.json(
      totalByPage.map(([page, total]) => ({
        page,
        total,
        month: monthByPage[page] || 0,
      }))
    )
  } catch {
    res.status(500).json({ error: 'Failed to fetch pages' })
  }
})

// GET /dashboard/realtime
router.get('/realtime', async (_req: Request, res: Response) => {
  try {
    const analytics = await store.getAnalytics()
    const fiveMinAgo = Date.now() - 5 * 60 * 1000
    const active = Object.values(analytics.activeSessions)
      .filter((s) => new Date(s.lastSeen).getTime() >= fiveMinAgo)
      .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime())
    res.json({ count: active.length, sessions: active })
  } catch {
    res.status(500).json({ error: 'Failed to fetch realtime' })
  }
})

export { router as dashboardRouter }
