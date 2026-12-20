import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { store } from '../db/store'
import { env } from '../config/env'
import { authMiddleware, AuthedRequest } from '../middleware/auth'

const router = Router()

const LOGIN_WINDOW_MS = 15 * 60 * 1000
const MAX_FAILED_LOGIN_ATTEMPTS = 5
const ADMIN_JWT_EXPIRY = '24h'

// Pre-computed dummy bcrypt hash (cost 12) for constant-time comparison when email is unknown
const DUMMY_BCRYPT_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO7bN8oV6f7rV4qF7p8E3R7rZ9b8fR1mG'

interface LockoutEntry {
  failures: number
  windowExpiresAt: number
}

const failedLoginByIp = new Map<string, LockoutEntry>()

function getClientIp(req: Request): string {
  const xff = req.headers['x-forwarded-for']
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim()
  }
  return req.ip || req.socket.remoteAddress || 'unknown'
}

function getLockoutRemainingSeconds(ip: string): number {
  const entry = failedLoginByIp.get(ip)
  if (!entry) return 0
  const now = Date.now()
  if (now >= entry.windowExpiresAt) {
    failedLoginByIp.delete(ip)
    return 0
  }
  if (entry.failures >= MAX_FAILED_LOGIN_ATTEMPTS) {
    return Math.max(1, Math.ceil((entry.windowExpiresAt - now) / 1000))
  }
  return 0
}

function recordFailedLogin(ip: string): number {
  const now = Date.now()
  const existing = failedLoginByIp.get(ip)
  if (!existing || now >= existing.windowExpiresAt) {
    failedLoginByIp.set(ip, { failures: 1, windowExpiresAt: now + LOGIN_WINDOW_MS })
    return 1
  }
  existing.failures += 1
  return existing.failures
}

function clearFailedLogin(ip: string): void {
  failedLoginByIp.delete(ip)
}

// Strict login failed-attempt rate limiter (max 5 failed attempts per IP per 15 min)
const loginFailLimiter = rateLimit({
  windowMs: LOGIN_WINDOW_MS,
  max: MAX_FAILED_LOGIN_ATTEMPTS,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => getClientIp(req),
  message: {
    error: 'Too many failed login attempts. Please try again in 15 minutes.',
  },
})

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(200),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6).max(200),
  newPassword: z.string().min(10, 'New password must be at least 10 characters').max(200),
})

// POST /auth/login
router.post('/login', loginFailLimiter, async (req: Request, res: Response) => {
  const ip = getClientIp(req)
  const retryAfter = getLockoutRemainingSeconds(ip)
  if (retryAfter > 0) {
    res.setHeader('Retry-After', String(retryAfter))
    return res.status(429).json({
      error: 'Too many failed login attempts. Please try again later.',
      retryAfterSeconds: retryAfter,
    })
  }

  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    recordFailedLogin(ip)
    return res.status(400).json({ error: 'Invalid credentials' })
  }

  const email = parsed.data.email.toLowerCase()
  const { password } = parsed.data

  try {
    const authDoc = await store.getAuth()
    const admin = authDoc.admins.find((a) => a.email === email)
    if (!admin) {
      await bcrypt.compare(password, DUMMY_BCRYPT_HASH)
      const attempts = recordFailedLogin(ip)
      if (attempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
        const lockSec = getLockoutRemainingSeconds(ip)
        res.setHeader('Retry-After', String(lockSec))
        return res.status(429).json({
          error: 'Too many failed login attempts. Account login temporarily locked for 15 minutes.',
          retryAfterSeconds: lockSec,
        })
      }
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const valid = await bcrypt.compare(password, admin.passwordHash)
    if (!valid) {
      const attempts = recordFailedLogin(ip)
      if (attempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
        const lockSec = getLockoutRemainingSeconds(ip)
        res.setHeader('Retry-After', String(lockSec))
        return res.status(429).json({
          error: 'Too many failed login attempts. Account login temporarily locked for 15 minutes.',
          retryAfterSeconds: lockSec,
        })
      }
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    clearFailedLogin(ip)
    admin.lastLoginAt = new Date().toISOString()
    await store.saveAuth(authDoc)

    const token = jwt.sign(
      { adminId: admin.id, email: admin.email },
      env.jwtSecret,
      { expiresIn: ADMIN_JWT_EXPIRY }
    )

    return res.json({ token, email: admin.email, expiresIn: ADMIN_JWT_EXPIRY })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ error: 'Authentication failed' })
  }
})

// GET /auth/verify
router.get('/verify', authMiddleware, async (req: AuthedRequest, res: Response) => {
  return res.json({ valid: true, admin: req.admin })
})

// POST /auth/change-password
router.post('/change-password', authMiddleware, async (req: AuthedRequest, res: Response) => {
  const parsed = changePasswordSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password input' })
  }

  try {
    const authDoc = await store.getAuth()
    const admin = authDoc.admins.find((a) => a.id === req.admin!.adminId)
    if (!admin) {
      return res.status(404).json({ error: 'Account not found' })
    }

    const valid = await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect' })
    }

    admin.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12)
    await store.saveAuth(authDoc)

    return res.json({ ok: true })
  } catch (err) {
    console.error('Change password error:', err)
    return res.status(500).json({ error: 'Failed to update password' })
  }
})

export { router as authRouter }
