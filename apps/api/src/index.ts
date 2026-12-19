import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'

import { env } from './config/env'
import { prisma } from './db/prisma'
import { seedDefaultContent } from './db/defaults'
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

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
)

// CORS — explicit allowlist (Cloudflare Pages custom domains + preview + configured FRONTEND_URL)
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
      // Allow non-browser / healthcheck requests with no Origin header
      if (!origin) return callback(null, true)
      if (staticOrigins.has(origin)) return callback(null, true)
      // Allow Cloudflare Pages preview deployments for this repo if configured
      if (/^https:\/\/[a-z0-9-]+\.pages\.dev$/.test(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Origin not allowed by CORS'))
    },
    credentials: true,
  })
)

app.use(compression())
app.use(express.json({ limit: '256kb' }))
app.use(morgan(env.isProd ? 'combined' : 'dev'))

// Rate limiting — properly applied to active route prefixes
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

// Health check (exempt from rate limiting)
app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok', db: 'ok', timestamp: new Date().toISOString() })
  } catch {
    res.status(503).json({ status: 'degraded', db: 'unreachable' })
  }
})

// Routes
app.use('/auth', authLimiter, authRouter)
app.use('/leads', leadLimiter, leadsRouter)
app.use('/track', generalLimiter, trackRouter)
app.use('/content', generalLimiter, contentRouter)          // public read-only
app.use('/settings', generalLimiter, settingsRouter)        // GET public; PUT admin-only
app.use('/dashboard', generalLimiter, authMiddleware, dashboardRouter)
app.use('/cms', generalLimiter, authMiddleware, cmsRouter)  // admin read + write

// 404
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// Error handler (never leak stack traces or DB internals to clients)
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

  // Create initial admin account from env vars if none exists
  if (env.adminPassword && (await prisma.admin.count()) === 0) {
    const email = env.adminEmail.toLowerCase()
    await prisma.admin.create({
      data: {
        email,
        passwordHash: await bcrypt.hash(env.adminPassword, 12),
      },
    })
    console.log(`Admin account bootstrapped for ${email}`)
  }

  // Seed resume defaults into empty tables without overwriting user edits
  await seedDefaultContent(false)
}

if (require.main === module) {
  app.listen(env.port, () => {
    console.log(`API server listening on port ${env.port}`)
    bootstrap().catch((e) => console.error('Startup bootstrap failed:', e.message))
  })

  // Cleanup stale realtime sessions every minute
  setInterval(async () => {
    const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000)
    await prisma.activeSession.deleteMany({ where: { lastSeen: { lt: tenMinAgo } } }).catch(() => {})
  }, 60_000)
}

export default app
