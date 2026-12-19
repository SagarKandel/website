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

    if (env.smtpHost && env.smtpUser && env.smtpPass && env.notifyEmail) {
      const safeName = escapeHtml(name)
      const safeEmail = escapeHtml(email)
      const safeSubject = escapeHtml(subject)
      const safeMessage = escapeHtml(message)
      const safeCountry = escapeHtml(country || 'Unknown')
      const safeFirst = escapeHtml(name.split(' ')[0])

      try {
        const transporter = createTransporter()
        await transporter.sendMail({
          from: `"Sagar Kandel Portfolio" <${env.smtpUser}>`,
          to: env.notifyEmail,
          replyTo: email,
          subject: `[sagarkandel.com] New inquiry: ${subject}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0a0c0f; color: #f3f5f8; padding: 28px; border: 1px solid #1f2630; max-width: 600px;">
              <p style="font-family: monospace; font-size: 11px; letter-spacing: 0.12em; color: #38bdf8; margin: 0 0 8px;">PORTFOLIO // NEW LEAD</p>
              <h2 style="margin: 0 0 20px; font-weight: 600;">${safeSubject}</h2>
              <table style="width:100%; border-collapse:collapse; font-size: 14px;">
                <tr><td style="color:#8b95a5; padding:6px 0; width: 90px;">From</td><td>${safeName} (${safeEmail})</td></tr>
                <tr><td style="color:#8b95a5; padding:6px 0;">Country</td><td>${safeCountry}</td></tr>
                <tr><td style="color:#8b95a5; padding:6px 0;">Lead ID</td><td style="font-family: monospace; color:#38bdf8;">${lead.id}</td></tr>
              </table>
              <div style="margin-top:20px; padding:16px; background:#111419; border:1px solid #1f2630; white-space:pre-wrap; line-height:1.6;">${safeMessage}</div>
              <p style="color:#8b95a5; margin-top:20px; font-size:12px;">
                Manage in Admin Console: <a href="https://sagarkandel.com/admin" style="color:#38bdf8;">sagarkandel.com/admin</a>
              </p>
            </div>
          `,
        })

        await transporter.sendMail({
          from: `"Sagar Kandel" <${env.smtpUser}>`,
          to: email,
          subject: `Message received — ${subject}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0a0c0f; color: #f3f5f8; padding: 28px; border: 1px solid #1f2630; max-width: 600px;">
              <p style="font-family: monospace; font-size: 11px; letter-spacing: 0.12em; color: #38bdf8; margin: 0 0 8px;">CONFIRMATION</p>
              <h2 style="margin: 0 0 16px; font-weight: 600;">Thanks for reaching out, ${safeFirst}.</h2>
              <p style="color:#c4ccd8; line-height:1.6;">I've received your message regarding <strong>${safeSubject}</strong> and will get back to you within 24–48 hours.</p>
              <hr style="border:none; border-top:1px solid #1f2630; margin:20px 0;">
              <p style="color:#8b95a5; font-size:13px; margin:0;">Sagar Kandel — Network &amp; Systems Engineer<br>Sydney, NSW, Australia · sagarkandel.com</p>
            </div>
          `,
        })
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
