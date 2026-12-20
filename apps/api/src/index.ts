import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'

import { env } from './config/env'
import { newId, store } from './db/store'
import { DEFAULT_SITE_SETTINGS } from './db/defaults'
import { trackRouter } from './routes/track'
import { leadsRouter } from './routes/leads'
import { authRouter } from './routes/auth'
import { dashboardRouter } from './routes/dashboard'
import { cmsRouter, contentRouter } from './routes/cms'
import { settingsRouter } from './routes/settings'
import { authMiddleware } from './middleware/auth'

const app = express()

app.set('trust proxy', 1)
app.disable('x-powered-by')

// Redirect secondary Nepal domain cleanly to primary Cloudflare Pages site
app.use((req, res, next) => {
  const host = (req.hostname || (req.headers.host as string) || '').toLowerCase().split(':')[0]
  if (host === 'sagar-kandel.com.np' || host === 'www.sagar-kandel.com.np') {
    return res.redirect(301, `https://sagarkandel.com${req.originalUrl}`)
  }
  next()
})

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
)

// CORS allowlist
const staticOrigins = new Set(
  [
    'https://sagarkandel.com',
    'https://www.sagarkandel.com',
    'https://sagar-kandel.com.np',
    'https://www.sagar-kandel.com.np',
    env.frontendUrl,
    ...env.allowedOrigins,
    ...(env.isProd ? [] : ['http://localhost:3000', 'http://127.0.0.1:3000']),
  ].filter(Boolean)
)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true)
      if (staticOrigins.has(origin)) return callback(null, true)
      if (/^https:\/\/[a-z0-9-]+\.pages\.dev$/.test(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Origin not allowed by CORS'))
    },
    credentials: true,
  })
)

app.use(compression())
app.use(express.json({ limit: '8mb' }))
app.use(morgan(env.isProd ? 'combined' : 'dev'))

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
})

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
})

const leadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions, please try again later.' },
})

// Health check
app.get('/health', async (_req, res) => {
  try {
    await store.ping()
    res.json({ status: 'ok', db: 'ok', driver: store.driver, timestamp: new Date().toISOString() })
  } catch (err: any) {
    console.error('Health check failed:', err?.message)
    res.status(503).json({ status: 'degraded', db: 'unreachable' })
  }
})

// Routes
app.use('/auth', authLimiter, authRouter)
app.use('/leads', leadLimiter, leadsRouter)
app.use('/track', generalLimiter, trackRouter)
app.use('/content', generalLimiter, contentRouter)
app.use('/settings', generalLimiter, settingsRouter)
app.use('/dashboard', generalLimiter, authMiddleware, dashboardRouter)
app.use('/cms', generalLimiter, authMiddleware, cmsRouter)

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ error: 'Origin not allowed' })
  }
  console.error('Unhandled API error:', err.message)
  return res.status(500).json({ error: 'Internal server error' })
})

let bootstrapped = false
export async function bootstrap() {
  if (bootstrapped) return
  bootstrapped = true

  if (env.adminPassword) {
    const authDoc = await store.getAuth()
    if (authDoc.admins.length === 0) {
      const email = env.adminEmail.toLowerCase()
      authDoc.admins.push({
        id: newId('adm'),
        email,
        passwordHash: await bcrypt.hash(env.adminPassword, 12),
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      })
      await store.saveAuth(authDoc)
      console.log(`Admin account bootstrapped for ${email}`)
    }
  }

  const doc = await store.seedDefaults(false)

  // One-time v2 sync for brand-new / pre-v2 DBs only
  if (!doc.settings.cms_schema_version) {
    const fresh = await store.seedDefaults(true)
    fresh.settings.cms_schema_version = '2026-v3'
    await store.saveCms(fresh)
    return
  }

  // Non-destructive v3 sync: update Bharatpur, Chitwan roots & travel coordinates
  // while strictly preserving all admin uploads (profile_photo_url, brand_logo_url, resume_url, media)
  if (doc.settings.cms_schema_version !== '2026-v3') {
    const v3Keys = [
      'about_roots',
      'about_story',
      'hero_hover_bio',
      'hero_hover_tags',
      'travel_places',
    ] as const
    for (const key of v3Keys) {
      if (DEFAULT_SITE_SETTINGS[key]) {
        doc.settings[key] = DEFAULT_SITE_SETTINGS[key]
      }
    }
    doc.settings.cms_schema_version = '2026-v3'
    await store.saveCms(doc)
  }
}

if (require.main === module) {
  app.listen(env.port, () => {
    console.log(`API server listening on port ${env.port} (${store.driver})`)
    bootstrap().catch((e) => console.error('Startup bootstrap failed:', e.message))
  })
}

export default app
