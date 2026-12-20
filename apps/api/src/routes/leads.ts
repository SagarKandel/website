import { Router, Request, Response } from 'express'
import { z } from 'zod'
import nodemailer from 'nodemailer'
import { newId, store } from '../db/store'
import { env } from '../config/env'

const router = Router()

const leadSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
})

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getIP(req: Request): string {
  return (
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    ''
  )
}

function getCountry(req: Request): string | null {
  return (
    (req.headers['x-vercel-ip-country'] as string) ||
    (req.headers['cf-ipcountry'] as string) ||
    null
  )
}

const createTransporter = () =>
  nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  })

// POST /leads — submit contact form
router.post('/', async (req: Request, res: Response) => {
  const parsed = leadSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() })
  }

  const { name, email, subject, message } = parsed.data
  const ip = getIP(req)
  const country = getCountry(req)
  const now = new Date().toISOString()

  try {
    const doc = await store.getLeads()
    const lead = {
      id: newId('lead'),
      name,
      email,
      subject,
      message,
      status: 'NEW' as const,
      notes: null,
      ip: ip || null,
      country,
      createdAt: now,
      updatedAt: now,
    }
    doc.leads.unshift(lead)
    await store.saveLeads(doc)

    let emailDelivered = false

    if (env.emailWorkerUrl && env.emailWorkerSecret) {
      try {
        const workerRes = await fetch(`${env.emailWorkerUrl}/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${env.emailWorkerSecret}`,
          },
          body: JSON.stringify({
            name,
            email,
            subject,
            message,
            leadId: lead.id,
            country: country || 'Unknown',
          }),
          signal: AbortSignal.timeout(10000),
        })
        if (workerRes.ok) {
          emailDelivered = true
        } else {
          const detail = await workerRes.text().catch(() => '')
          console.error('Cloudflare Email Worker send failed:', workerRes.status, detail.slice(0, 300))
        }
      } catch (workerErr) {
        console.error('Cloudflare Email Worker error (non-critical):', workerErr)
      }
    }

    if (!emailDelivered && env.smtpHost && env.smtpUser && env.smtpPass && env.notifyEmail) {
      const safeName = escapeHtml(name)
      const safeEmail = escapeHtml(email)
      const safeSubject = escapeHtml(subject)
      const safeMessage = escapeHtml(message)
      const safeCountry = escapeHtml(country || 'Unknown')
      const safeFirst = escapeHtml(name.split(' ')[0])
      const senderAddress = env.smtpFrom || 'contact@sagarkandel.com'

      try {
        const transporter = createTransporter()
        await transporter.sendMail({
          from: `"Sagar Kandel Portfolio" <${senderAddress}>`,
          to: env.notifyEmail,
          replyTo: email,
          subject: `[sagarkandel.com] ${subject}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #ffffff; color: #1d1d1f; padding: 28px; border: 1px solid #e5e5ea; border-radius: 16px; max-width: 600px;">
              <p style="font-size: 11px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: #0071e3; margin: 0 0 8px;">sagarkandel.com &middot; Contact Form</p>
              <h2 style="margin: 0 0 18px; font-weight: 600; color: #1d1d1f;">${safeSubject}</h2>
              <table style="width:100%; border-collapse:collapse; font-size: 14px;">
                <tr><td style="color:#6e6e73; padding:6px 0; width: 88px;">From</td><td>${safeName} (${safeEmail})</td></tr>
                <tr><td style="color:#6e6e73; padding:6px 0;">Country</td><td>${safeCountry}</td></tr>
                <tr><td style="color:#6e6e73; padding:6px 0;">Lead ID</td><td style="font-family: monospace; color:#0071e3;">${lead.id}</td></tr>
              </table>
              <div style="margin-top:18px; padding:16px; background:#f5f5f7; border-radius:12px; white-space:pre-wrap; line-height:1.65;">${safeMessage}</div>
              <p style="color:#6e6e73; margin-top:20px; font-size:12px;">
                Manage in Admin Console: <a href="https://sagarkandel.com/admin" style="color:#0071e3;">sagarkandel.com/admin</a>
              </p>
            </div>
          `,
        })

        await transporter.sendMail({
          from: `"Sagar Kandel" <${senderAddress}>`,
          to: email,
          replyTo: env.notifyEmail,
          subject: `Message received — ${subject}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #ffffff; color: #1d1d1f; padding: 28px; border: 1px solid #e5e5ea; border-radius: 16px; max-width: 600px;">
              <p style="font-size: 11px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: #0071e3; margin: 0 0 8px;">Confirmation</p>
              <h2 style="margin: 0 0 14px; font-weight: 600; color: #1d1d1f;">Thanks for reaching out, ${safeFirst}.</h2>
              <p style="color:#424245; line-height:1.6;">I've received your message regarding <strong>${safeSubject}</strong> and will get back to you within 24–48 hours.</p>
              <hr style="border:none; border-top:1px solid #e5e5ea; margin:20px 0;">
              <p style="color:#6e6e73; font-size:13px; margin:0;">Sagar Kandel — Network &amp; Systems Engineer<br>Sydney, NSW, Australia &middot; sagarkandel.com</p>
            </div>
          `,
        })
        emailDelivered = true
      } catch (emailErr) {
        console.error('Email send failed (non-critical):', emailErr)
      }
    }

    return res.status(201).json({ ok: true, id: lead.id })
  } catch (err) {
    console.error('Lead create error:', err)
    return res.status(500).json({ error: 'Failed to submit' })
  }
})

export { router as leadsRouter }
