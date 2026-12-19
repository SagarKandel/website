import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'

export interface AuthAdminPayload {
  adminId: string
  email: string
}

export interface AuthedRequest extends Request {
  admin?: AuthAdminPayload
}

export function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const token = authHeader.slice(7).trim()
    const payload = jwt.verify(token, env.jwtSecret) as AuthAdminPayload
    if (!payload?.adminId || !payload?.email) {
      return res.status(401).json({ error: 'Invalid token payload' })
    }
    req.admin = payload
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}
