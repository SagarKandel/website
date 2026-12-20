import type { PagesContext } from '../_lib/types'
import { checkDurableRateLimit, ensureSchema, jsonResponse, newId } from '../_lib/db'

const RATE_WINDOW_MS = 15 * 60 * 1000
const RATE_MAX_REQUESTS = 5
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Turnstile: must match the `action` set on the widget in ContactSection.tsx
const TURNSTILE_ACTION = 'contact'
// Frontend hostnames allowed to mint tokens (override with env TURNSTILE_HOSTNAMES, comma-separated).
// Never include localhost/127.0.0.1 here for production.
const DEFAULT_TURNSTILE_HOSTNAMES = ['sagarkandel.com', 'website-co1.pages.dev']
const PAGES_PREVIEW_SUFFIX = '.website-co1.pages.dev'

function isAllowedTurnstileHostname(hostname: string | undefined, configured?: string): boolean {
  if (!hostname) return false
  const allowed = (configured || '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean)
  const list = allowed.length > 0 ? allowed : DEFAULT_TURNSTILE_HOSTNAMES
  const host = hostname.toLowerCase()
  return list.includes(host) || host.endsWith(PAGES_PREVIEW_SUFFIX)
}

// Secondary in-isolate rate limit guard in case D1 is temporarily unavailable
const isolateBuckets = new Map<string, { count: number; resetAt: number }>()

function isIsolateRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = isolateBuckets.get(ip)
  if (!entry || now > entry.resetAt) {
    isolateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > RATE_MAX_REQUESTS
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context
  const contentType = request.headers.get('content-type') || ''
  const wantsJson =
    (request.headers.get('accept') || '').includes('application/json') ||
    contentType.includes('application/json')

  const respondError = (
    message: string,
    status: number,
    extraHeaders: Record<string, string> = {}
  ): Response => {
    if (wantsJson) return jsonResponse({ ok: false, error: message }, status, extraHeaders)
    const url = new URL('/#contact', request.url)
    url.searchParams.set('error', message)
    return Response.redirect(url.toString(), 303)
  }

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  const country = request.headers.get('cf-ipcountry') || null

  // Per-IP rate limiting (durable D1 + in-isolate guard)
  if (isIsolateRateLimited(clientIp)) {
    return respondError('Too many messages sent recently. Please try again in 15 minutes.', 429, {
      'Retry-After': String(Math.ceil(RATE_WINDOW_MS / 1000)),
    })
  }
  if (env.DB) {
    try {
      const rl = await checkDurableRateLimit(env.DB, `contact:${clientIp}`, RATE_MAX_REQUESTS, RATE_WINDOW_MS)
      if (rl.limited) {
        return respondError('Too many messages sent recently. Please try again in 15 minutes.', 429, {
          'Retry-After': String(rl.retryAfterSec),
        })
      }
    } catch (err) {
      console.error('Rate limit check error:', err)
    }
  }

  let name = ''
  let email = ''
  let subject = ''
  let message = ''
  let honeypot = ''
  let turnstileToken = ''

  try {
    if (contentType.includes('application/json')) {
      const body = (await request.json()) as Record<string, unknown>
      name = String(body.name ?? '').trim()
      email = String(body.email ?? '').trim()
      subject = String(body.subject ?? '').trim()
      message = String(body.message ?? '').trim()
      honeypot = String(body.website ?? '').trim()
      turnstileToken = String(body.turnstileToken ?? body['cf-turnstile-response'] ?? '').trim()
    } else {
      const fd = await request.formData()
      name = String(fd.get('name') ?? '').trim()
      email = String(fd.get('email') ?? '').trim()
      subject = String(fd.get('subject') ?? '').trim()
      message = String(fd.get('message') ?? '').trim()
      honeypot = String(fd.get('website') ?? '').trim()
      turnstileToken = String(fd.get('cf-turnstile-response') ?? '').trim()
    }
  } catch {
    return respondError('Invalid form submission payload.', 400)
  }

  // Silent honeypot drop for automated spam bots
  if (honeypot.length > 0) {
    if (wantsJson) return jsonResponse({ ok: true, id: 'accepted' }, 200)
    return Response.redirect(new URL('/?sent=1#contact', request.url).toString(), 303)
  }

  if (name.length < 2 || name.length > 100) {
    return respondError('Please enter your name (2–100 characters).', 400)
  }
  if (!EMAIL_RE.test(email) || email.length > 160) {
    return respondError('Please provide a valid email address.', 400)
  }
  if (subject.length < 3 || subject.length > 200) {
    return respondError('Please enter a subject (3–200 characters).', 400)
  }
  if (message.length < 10 || message.length > 5000) {
    return respondError('Please enter a message of at least 10 characters.', 400)
  }

  // Mandatory Cloudflare Turnstile verification
  const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim()
  if (!turnstileSecret) {
    console.error('TURNSTILE_SECRET_KEY is not configured in Cloudflare Pages environment')
    return respondError('Contact verification is temporarily unavailable. Please email directly.', 503)
  }
  if (!turnstileToken) {
    return respondError('Please complete the human verification check and try again.', 400)
  }
  if (typeof turnstileToken !== 'string' || turnstileToken.length > 2048) {
    return respondError('Verification failed. Please retry the security check.', 403)
  }

  try {
    const verifyBody = new URLSearchParams({
      secret: turnstileSecret,
      response: turnstileToken,
      remoteip: clientIp,
    })
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: verifyBody,
      signal: AbortSignal.timeout(10_000),
    })
    const verifyData = (await verifyRes.json().catch(() => ({}))) as {
      success?: boolean
      action?: string
      hostname?: string
      'error-codes'?: string[]
    }
    if (
      !verifyRes.ok ||
      !verifyData.success ||
      verifyData.action !== TURNSTILE_ACTION ||
      !isAllowedTurnstileHostname(verifyData.hostname, env.TURNSTILE_HOSTNAMES)
    ) {
      console.warn('Turnstile rejected', {
        codes: verifyData['error-codes'],
        action: verifyData.action,
        hostname: verifyData.hostname,
      })
      return respondError('Verification failed. Please retry the security check.', 403)
    }
  } catch (err) {
    console.error('Turnstile siteverify error:', err)
    return respondError('Unable to verify security check right now. Please try again.', 502)
  }

  if (!env.DB) {
    console.error('D1 binding env.DB is missing')
    return respondError('Contact storage is temporarily unavailable. Please email directly.', 503)
  }

  const id = newId('lead')
  const now = new Date().toISOString()

  try {
    await ensureSchema(env.DB)
    await env.DB.prepare(
      `INSERT INTO leads (id, name, email, subject, message, status, notes, ip, country, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'NEW', NULL, ?, ?, ?, ?)`
    )
      .bind(id, name, email, subject, message, clientIp, country, now, now)
      .run()
  } catch (err) {
    console.error('Failed to insert lead into D1:', err)
    return respondError('Could not save your message right now. Please email directly.', 500)
  }

  // Optional non-blocking email notification via Cloudflare Email Worker
  if (env.EMAIL_WORKER_URL) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (env.EMAIL_WORKER_SECRET) {
      headers['X-Webhook-Secret'] = env.EMAIL_WORKER_SECRET
    }
    try {
      await fetch(env.EMAIL_WORKER_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({ id, name, email, subject, message, country, createdAt: now }),
      })
    } catch (err) {
      console.error('Optional Email Worker notification failed:', err)
    }
  }

  if (wantsJson) {
    return jsonResponse({ ok: true, id, message: 'Message received.' }, 201)
  }
  return Response.redirect(new URL('/?sent=1#contact', request.url).toString(), 303)
}
