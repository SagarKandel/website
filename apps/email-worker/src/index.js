import { EmailMessage } from 'cloudflare:email'

const DEFAULT_SENDER = 'contact@sagarkandel.com'
const DEFAULT_DESTINATION = 'bindascandell@gmail.com'

function cleanHeader(value, maxLen = 200) {
  return String(value || '')
    .replace(/[\r\n\0]+/g, ' ')
    .trim()
    .slice(0, maxLen)
}

function escapeHtml(input) {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary).replace(/.{1,76}/g, '$&\r\n').trimEnd()
}

function encodeMimeWord(str) {
  const clean = cleanHeader(str, 240)
  if (/^[\x20-\x7E]*$/.test(clean)) return clean
  const bytes = new TextEncoder().encode(clean)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return `=?UTF-8?B?${btoa(binary)}?=`
}

function timingSafeEqual(a, b) {
  const enc = new TextEncoder()
  const ba = enc.encode(String(a || ''))
  const bb = enc.encode(String(b || ''))
  if (ba.length !== bb.length || ba.length === 0) return false
  let diff = 0
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i]
  return diff === 0
}

function buildMimeMessage({
  sender,
  destination,
  replyToName,
  replyToEmail,
  subject,
  leadId,
  country,
  message,
}) {
  const safeName = cleanHeader(replyToName, 100)
  const safeReplyEmail = cleanHeader(replyToEmail, 160)
  const safeSubject = cleanHeader(subject, 200)
  const safeLeadId = cleanHeader(leadId || 'direct', 80)
  const safeCountry = cleanHeader(country || 'Unknown', 60)
  const boundary = `sk_boundary_${crypto.randomUUID().replace(/-/g, '')}`
  const messageId = `<${crypto.randomUUID()}@sagarkandel.com>`
  const dateHeader = new Date().toUTCString()

  const plainBody = [
    `New contact form message from sagarkandel.com`,
    ``,
    `From: ${safeName} <${safeReplyEmail}>`,
    `Subject: ${safeSubject}`,
    `Country: ${safeCountry}`,
    `Lead ID: ${safeLeadId}`,
    ``,
    `Message:`,
    String(message || '').trim(),
    ``,
    `---`,
    `Hit Reply to respond directly to ${safeReplyEmail}.`,
    `Admin Console: https://sagarkandel.com/admin`,
  ].join('\r\n')

  const htmlBody = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1d1d1f;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:18px;border:1px solid rgba(0,0,0,0.08);padding:28px;">
      <p style="margin:0 0 8px;font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#0071e3;">sagarkandel.com &middot; Contact Form</p>
      <h2 style="margin:0 0 18px;font-size:22px;font-weight:600;color:#1d1d1f;">${escapeHtml(safeSubject)}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px;">
        <tr><td style="padding:6px 0;color:#6e6e73;width:88px;">From</td><td style="padding:6px 0;color:#1d1d1f;font-weight:500;">${escapeHtml(safeName)} &lt;<a href="mailto:${escapeHtml(safeReplyEmail)}" style="color:#0071e3;text-decoration:none;">${escapeHtml(safeReplyEmail)}</a>&gt;</td></tr>
        <tr><td style="padding:6px 0;color:#6e6e73;">Country</td><td style="padding:6px 0;color:#1d1d1f;">${escapeHtml(safeCountry)}</td></tr>
        <tr><td style="padding:6px 0;color:#6e6e73;">Lead ID</td><td style="padding:6px 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#0071e3;">${escapeHtml(safeLeadId)}</td></tr>
      </table>
      <div style="padding:16px 18px;background:#f5f5f7;border-radius:12px;font-size:14px;line-height:1.65;white-space:pre-wrap;color:#1d1d1f;">${escapeHtml(String(message || '').trim())}</div>
      <p style="margin:20px 0 0;font-size:12px;color:#6e6e73;">
        Reply directly to this email to respond to ${escapeHtml(safeName)}, or manage in <a href="https://sagarkandel.com/admin" style="color:#0071e3;text-decoration:none;">sagarkandel.com/admin</a>.
      </p>
    </div>
  </body>
</html>`

  const quotedReplyName = safeName.replace(/["\\]/g, '')

  return [
    `From: "Sagar Kandel Portfolio" <${sender}>`,
    `To: <${destination}>`,
    `Reply-To: "${quotedReplyName}" <${safeReplyEmail}>`,
    `Subject: ${encodeMimeWord(`[sagarkandel.com] ${safeSubject}`)}`,
    `Date: ${dateHeader}`,
    `Message-ID: ${messageId}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: base64`,
    ``,
    encodeBase64Utf8(plainBody),
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset=UTF-8`,
    `Content-Transfer-Encoding: base64`,
    ``,
    encodeBase64Utf8(htmlBody),
    ``,
    `--${boundary}--`,
    ``,
  ].join('\r\n')
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (request.method === 'GET' && url.pathname === '/health') {
      return Response.json({
        status: 'ok',
        sender: env.SENDER_EMAIL || DEFAULT_SENDER,
        emailBindingReady: Boolean(env.SEND_EMAIL),
      })
    }

    if (request.method !== 'POST' || url.pathname !== '/send') {
      return Response.json({ error: 'Not found' }, { status: 404 })
    }

    const expectedSecret = (env.EMAIL_WORKER_SECRET || '').trim()
    const authHeader = request.headers.get('Authorization') || ''
    const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''

    if (!expectedSecret || !timingSafeEqual(provided, expectedSecret)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let body
    try {
      body = await request.json()
    } catch {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const name = cleanHeader(body?.name, 100)
    const email = cleanHeader(body?.email, 160)
    const subject = cleanHeader(body?.subject, 200)
    const message = String(body?.message || '').trim().slice(0, 5000)

    if (!name || !email || !email.includes('@') || !subject || !message) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!env.SEND_EMAIL) {
      return Response.json({ error: 'SEND_EMAIL binding is not configured' }, { status: 500 })
    }

    const sender = (env.SENDER_EMAIL || DEFAULT_SENDER).trim()
    const destination = (env.DESTINATION_EMAIL || DEFAULT_DESTINATION).trim()

    const rawMime = buildMimeMessage({
      sender,
      destination,
      replyToName: name,
      replyToEmail: email,
      subject,
      leadId: body?.leadId,
      country: body?.country,
      message,
    })

    try {
      const emailMessage = new EmailMessage(sender, destination, rawMime)
      await env.SEND_EMAIL.send(emailMessage)
      return Response.json({ ok: true, sender })
    } catch (err) {
      return Response.json(
        { error: 'Failed to send email', detail: err?.message || String(err) },
        { status: 502 }
      )
    }
  },
}
