import crypto from 'crypto'

const isProd = process.env.NODE_ENV === 'production'

// Never allow a predictable hardcoded JWT secret in production.
// In local development, generate an ephemeral random secret per boot if unset.
const resolvedJwtSecret = process.env.JWT_SECRET?.trim()
if (isProd && (!resolvedJwtSecret || resolvedJwtSecret.length < 32)) {
  throw new Error('FATAL: JWT_SECRET must be set to a strong secret (at least 32 characters) in production.')
}

export const env = {
  isProd,
  port: Number(process.env.PORT) || 4000,
  jwtSecret: resolvedJwtSecret || crypto.randomBytes(32).toString('hex'),
  frontendUrl: process.env.FRONTEND_URL?.trim() || '',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  adminEmail: process.env.ADMIN_EMAIL?.trim() || 'admin@sagarkandel.com',
  adminPassword: process.env.ADMIN_PASSWORD?.trim() || '',
  emailWorkerUrl: (process.env.EMAIL_WORKER_URL?.trim() || '').replace(/\/+$/, ''),
  emailWorkerSecret: process.env.EMAIL_WORKER_SECRET?.trim() || '',
  smtpHost: process.env.SMTP_HOST?.trim() || '',
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpUser: process.env.SMTP_USER?.trim() || '',
  smtpPass: process.env.SMTP_PASS?.trim() || '',
  smtpFrom: process.env.SMTP_FROM?.trim() || 'contact@sagarkandel.com',
  notifyEmail: process.env.NOTIFY_EMAIL?.trim() || '',
}
