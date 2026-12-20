'use client'

import { useEffect, useRef, useState } from 'react'
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile'
import { toast } from 'sonner'
import { AlertCircle, ArrowUpRight, Check, CheckCircle2, Copy, Mail, Send } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { PlainEmailLink } from '@/components/ui/PlainEmailLink'
import { useSettings } from '@/lib/content'

const empty = { name: '', email: '', subject: '', message: '', website: '' }

const TURNSTILE_SITE_KEY = (
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAG4sphrOREQImOjx'
).trim()

function describeTurnstileError(code?: string): string {
  const c = String(code || '')
  if (c.startsWith('1102')) {
    return `Security check not authorised for this domain (error ${c}). Please email directly.`
  }
  if (c.startsWith('3000') || c.startsWith('6000')) {
    return `Security check could not confirm you (error ${c}). Disable ad-blockers/VPN or try another browser.`
  }
  return `Security check failed${c ? ` (error ${c})` : ''}. Please refresh and try again.`
}

const QUICK_TOPICS = [
  'Network & Infrastructure Role',
  'Systems Engineering Role',
  'AWS / Cloud Infrastructure',
  'Technical Discussion',
]

export default function ContactSection() {
  const s = useSettings()
  const turnstileRef = useRef<TurnstileInstance | null>(null)
  const [form, setForm] = useState(empty)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileError, setTurnstileError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  // Support non-JS 303 redirect status query parameters (?sent=1 or ?error=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('sent') === '1') {
      setSent(true)
      setStatusMessage({
        type: 'success',
        text: "Message received — I'll respond within 24–48 hours.",
      })
    } else if (params.get('error')) {
      setStatusMessage({
        type: 'error',
        text: params.get('error') || 'Unable to submit form. Please try again.',
      })
    }
  }, [])

  const set =
    (k: keyof typeof empty) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [k]: e.target.value })

  const copyEmail = () => {
    navigator.clipboard?.writeText(s.social_email).then(() => {
      setCopiedEmail(true)
      toast.success(`Copied ${s.social_email}`)
      setTimeout(() => setCopiedEmail(false), 1800)
    })
  }

  const resetTurnstile = () => {
    setTurnstileToken('')
    turnstileRef.current?.reset()
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!turnstileToken) {
      setStatusMessage({
        type: 'error',
        text: 'Please complete the security verification check before sending.',
      })
      return
    }

    setStatusMessage(null)
    setLoading(true)

    // Exact field name matched to apps/web/functions/api/contact.ts (body.turnstileToken)
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
      website: form.website,
      turnstileToken,
    }

    try {
      // Cloudflare Pages Function POST /api/contact (validation + Turnstile + D1 rate limit + D1 leads)
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Submission failed. Please check your details and try again.')
      }

      setSent(true)
      setForm(empty)
      const okMsg = "Message received — I'll respond within 24–48 hours."
      setStatusMessage({ type: 'success', text: okMsg })
      toast.success(okMsg)
    } catch (err: any) {
      const errMsg =
        err?.message || `Unable to deliver message right now. Please email ${s.social_email} directly.`
      setStatusMessage({ type: 'error', text: errMsg })
      toast.error(errMsg)
    } finally {
      // Turnstile tokens are single-use: always reset after submit or on error
      resetTurnstile()
      setLoading(false)
    }
  }

  const channels = [
    s.social_linkedin && {
      label: 'LinkedIn',
      href: s.social_linkedin,
      value: s.social_linkedin.replace(/^https?:\/\/(www\.)?/, ''),
    },
    s.social_github && {
      label: 'GitHub',
      href: s.social_github,
      value: s.social_github.replace(/^https?:\/\/(www\.)?/, ''),
    },
    s.social_phone && {
      label: 'Phone',
      href: `tel:${s.social_phone.replace(/\s+/g, '')}`,
      value: s.social_phone,
    },
  ].filter(Boolean) as { label: string; href: string; value: string }[]

  return (
    <section id="contact" className="border-b border-line/10 bg-surface py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          index="07"
          label="Contact"
          title={s.contact_heading}
          subtitle={s.contact_subtitle}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Direct Channels */}
          <Reveal className="lg:col-span-5">
            <div className="infra-panel flex h-full flex-col rounded-2xl p-6 sm:p-7">
              <p className="mb-5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-accent">
                Direct Channels
              </p>

              <div className="divide-y divide-line/10">
                <div className="flex items-center justify-between gap-3 pb-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs uppercase tracking-wider text-muted">
                      Email
                    </p>
                    <div className="mt-1 truncate text-sm font-medium text-ink">
                      <PlainEmailLink
                        email={s.social_email}
                        className="underline-offset-4 transition-colors hover:text-accent hover:underline"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label="Copy email address"
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-line/15 bg-bg px-3.5 py-2 text-xs font-medium text-ink-2 transition-colors hover:border-accent/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={13} className="text-accent" />
                        <span className="text-accent">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {channels.map((c) => (
                  <a
                    key={c.label}
                    href={c.href}
                    target={c.href.startsWith('http') ? '_blank' : undefined}
                    rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group flex min-h-[56px] items-center justify-between gap-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs uppercase tracking-wider text-muted">
                        {c.label}
                      </p>
                      <p className="mt-1 truncate text-sm font-medium text-ink transition-colors group-hover:text-accent">
                        {c.value}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    />
                  </a>
                ))}
              </div>

              <div className="mt-auto pt-6">
                <div className="rounded-xl border border-line/10 bg-bg p-4">
                  <p className="font-mono text-xs uppercase tracking-wider text-muted">
                    Location &amp; Work Rights
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">{s.hero_location}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-2">{s.hero_work_rights}</p>
                  {s.hero_available === 'true' && (
                    <p className="mt-2.5 text-xs font-semibold text-accent">{s.hero_available_text}</p>
                  )}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Inquiry Form (POST /api/contact + Turnstile + aria-live) */}
          <Reveal delay={0.06} className="lg:col-span-7">
            <div className="infra-panel rounded-2xl p-6 sm:p-8">
              <div aria-live="polite" aria-atomic="true">
                {statusMessage?.type === 'error' && (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-xs leading-relaxed text-ink"
                  >
                    <AlertCircle size={16} className="mt-0.5 shrink-0 text-danger" />
                    <span>{statusMessage.text}</span>
                  </div>
                )}
              </div>

              {sent ? (
                <div role="status" aria-live="polite" className="py-10 text-center">
                  <CheckCircle2 size={40} className="mx-auto text-accent" />
                  <h3 className="display mt-4 text-2xl font-semibold text-ink">
                    Message received
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">
                    {statusMessage?.text ||
                      "Thanks for reaching out. Your message has been received and I'll get back to you within 24–48 hours."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false)
                      setStatusMessage(null)
                      setTurnstileToken('')
                    }}
                    className="btn-secondary mt-6 min-h-[40px]"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form method="POST" action="/api/contact" onSubmit={submit} className="space-y-5">
                  {/* Honeypot trap for bots */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Leave this field empty</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={set('website')}
                    />
                  </div>

                  <div>
                    <p className="mb-2.5 font-mono text-xs uppercase tracking-wider text-muted">
                      Quick Topic
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_TOPICS.map((topic) => {
                        const selected = form.subject === topic
                        return (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, subject: topic }))}
                            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                              selected
                                ? 'bg-accent font-semibold text-[#0B0D10]'
                                : 'border border-line/12 bg-bg text-ink-2 hover:border-line/25 hover:text-ink'
                            }`}
                          >
                            {topic}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-ink">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder="Your name"
                        value={form.name}
                        onChange={set('name')}
                        className="input-field min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-ink">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={160}
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={set('email')}
                        className="input-field min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-medium text-ink">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      minLength={3}
                      maxLength={200}
                      placeholder="Network & Infrastructure Role, consulting, or technical inquiry"
                      value={form.subject}
                      onChange={set('subject')}
                      className="input-field min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-ink">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      minLength={10}
                      maxLength={5000}
                      rows={5}
                      placeholder="Share details about the role, team, or infrastructure challenge…"
                      value={form.message}
                      onChange={set('message')}
                      className="input-field resize-y"
                    />
                  </div>

                  {/* Cloudflare Turnstile Managed Verification */}
                  <div className="pt-1">
                    <Turnstile
                      ref={turnstileRef}
                      siteKey={TURNSTILE_SITE_KEY}
                      onSuccess={(token) => {
                        setTurnstileToken(token)
                        setTurnstileError('')
                      }}
                      onExpire={() => setTurnstileToken('')}
                      onError={(code) => {
                        setTurnstileToken('')
                        setTurnstileError(describeTurnstileError(code))
                      }}
                      onUnsupported={() =>
                        setTurnstileError('Your browser is not supported by the security check. Please email directly.')
                      }
                      options={{
                        theme: 'dark',
                        action: 'contact',
                        retry: 'auto',
                        refreshExpired: 'auto',
                      }}
                    />
                    {turnstileError && (
                      <p role="alert" className="mt-2 text-xs text-amber-300">
                        {turnstileError}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-ink-2">
                      <Mail size={14} className="text-accent" />
                      <span>Or email</span>
                      <PlainEmailLink
                        email={s.social_email}
                        className="font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                      />
                    </span>
                    <button
                      type="submit"
                      disabled={loading || !turnstileToken}
                      className="btn-primary min-h-[44px] px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Send size={14} />
                      {loading ? 'Sending…' : 'Send message'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
