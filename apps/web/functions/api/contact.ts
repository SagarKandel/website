interface PagesEnv {
  API_BASE_URL?: string
  TURNSTILE_SECRET_KEY?: string
}

interface PagesContext {
  request: Request
  env: PagesEnv
}

interface RateBucket {
  count: number
  resetAt: number
}

// Per-isolate sliding window rate limit (secondary defense in addition to upstream API limiter)
const RATE_WINDOW_MS = 15 * 60 * 1000
const RATE_MAX_REQUESTS = 5
const rateBuckets = new Map<string, RateBucket>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = rateBuckets.get(ip)
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > RATE_MAX_REQUESTS
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context
  const contentType = request.headers.get('content-type') || ''
  const wantsJson = (request.headers.get('accept') || '').includes('application/json') || contentType.includes('application/json')

  const respondError = (message: string, status: number): Response => {
    if (wantsJson) return jsonResponse({ ok: false, error: message }, status)
    const url = new URL('/#contact', request.url)
    url.searchParams.set('error', message)
    return Response.redirect(url.toString(), 303)
  }

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'

  if (isRateLimited(clientIp)) {
    return respondError('Too many messages sent recently. Please try again in 15 minutes.', 429)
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

  // Verify Cloudflare Turnstile token when secret is configured in Cloudflare Pages
  if (env.TURNSTILE_SECRET_KEY) {
    if (!turnstileToken) {
      return respondError('Please complete the human verification check and try again.', 400)
    }
    const verifyBody = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: turnstileToken,
      remoteip: clientIp,
    })
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: verifyBody,
    })
    const verifyData = (await verifyRes.json().catch(() => ({}))) as { success?: boolean }
    if (!verifyData.success) {
      return respondError('Verification failed. Please retry the security check.', 403)
    }
  }

  const upstreamBase = (env.API_BASE_URL || 'https://api.sagarkandel.com').replace(/\/+$/, '')

  try {
    const upstreamRes = await fetch(`${upstreamBase}/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': clientIp,
      },
      body: JSON.stringify({ name, email, subject, message }),
    })

    if (!upstreamRes.ok) {
      const errData = (await upstreamRes.json().catch(() => ({}))) as { error?: string }
      return respondError(
        errData.error || 'Could not deliver your message right now. Please email directly.',
        upstreamRes.status >= 400 && upstreamRes.status < 500 ? upstreamRes.status : 502
      )
    }

    if (wantsJson) {
      return jsonResponse({ ok: true, message: 'Message received.' }, 201)
    }
    return Response.redirect(new URL('/?sent=1#contact', request.url).toString(), 303)
  } catch {
    return respondError('Upstream contact service is temporarily unreachable. Please email directly.', 503)
  }
}
