import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { store } from '../db/store'
import { env } from '../config/env'
import { authMiddleware, AuthedRequest } from '../middleware/auth'

const router = Router()

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(200),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6).max(200),
  newPassword: z.string().min(10, 'New password must be at least 10 characters').max(200),
})

// POST /auth/login
router.post('/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid credentials' })
  }

  const email = parsed.data.email.toLowerCase()
  const { password } = parsed.data

  try {
    const authDoc = await store.getAuth()
    const admin = authDoc.admins.find((a) => a.email === email)
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const valid = await bcrypt.compare(password, admin.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    admin.lastLoginAt = new Date().toISOString()
    await store.saveAuth(authDoc)

    const token = jwt.sign(
      { adminId: admin.id, email: admin.email },
      env.jwtSecret,
      { expiresIn: '7d' }
    )

    return res.json({ token, email: admin.email })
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
