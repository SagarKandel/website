'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { ArrowUpRight, Check, CheckCircle2, Copy, Mail, Send } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { getApiBase, useSettings } from '@/lib/content'

const empty = { name: '', email: '', subject: '', message: '' }

const QUICK_TOPICS = [
  'Network & Infrastructure Role',
  'Systems Engineering Role',
  'Cloud & Virtualization',
  'Technical Discussion',
]

export default function ContactSection() {
  const s = useSettings()
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)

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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const base = getApiBase()

    if (!base) {
      const mailto = `mailto:${encodeURIComponent(s.social_email)}?subject=${encodeURIComponent(
        form.subject
      )}&body=${encodeURIComponent(`From: ${form.name} (${form.email})\n\n${form.message}`)}`
      window.location.href = mailto
      toast.info(`Opening your email client to contact ${s.social_email}`)
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${base}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Submission failed')
      }
      setSent(true)
      setForm(empty)
      toast.success("Message received — I'll respond shortly.")
    } catch (err: any) {
      toast.error(err?.message || `Unable to reach API. Email me directly at ${s.social_email}`)
    } finally {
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
    <section id="contact" className="bg-surface py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="06"
          label="Contact"
          title={s.contact_heading}
          subtitle={s.contact_subtitle}
        />

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Direct Channels */}
          <Reveal className="lg:col-span-5">
            <div className="infra-panel flex h-full flex-col rounded-xl p-6 sm:p-7">
              <p className="mono-label mb-5 text-accent">Direct Channels</p>

              <div className="divide-y divide-line/10">
                {/* Email row with one-click copy */}
                <div className="flex items-center justify-between gap-3 pb-4">
                  <a href={`mailto:${s.social_email}`} className="group min-w-0 flex-1">
                    <p className="mono-label">Email</p>
                    <p className="mt-1 truncate text-sm font-medium text-ink transition-colors group-hover:text-accent">
                      {s.social_email}
                    </p>
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label="Copy email address"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line/12 bg-bg/80 px-2.5 py-1.5 font-mono text-[11px] text-ink-2 transition-colors hover:border-line/25 hover:text-accent"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={12} className="text-ok" />
                        <span className="text-ok">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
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
                    className="group flex items-center justify-between gap-4 py-4"
                  >
                    <div className="min-w-0">
                      <p className="mono-label">{c.label}</p>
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
                <div className="rounded-lg border border-line/10 bg-bg/75 p-4">
                  <p className="mono-label">Base & Availability</p>
                  <p className="mt-1 text-sm font-medium text-ink">{s.hero_location}</p>
                  <p className="mt-0.5 font-mono text-xs text-muted">{s.hero_timezone}</p>
                  {s.hero_available === 'true' && (
                    <p className="mt-2 font-mono text-xs text-ok">{s.hero_available_text}</p>
                  )}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Inquiry Form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="infra-panel rounded-xl p-6 sm:p-8">
              {sent ? (
                <div className="py-10 text-center">
                  <CheckCircle2 size={36} className="mx-auto text-ok" />
                  <h3 className="display mt-4 text-2xl font-semibold text-ink">
                    Message sent
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">
                    Thanks for reaching out. Your inquiry has been logged and I&apos;ll get back to you within 24–48 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="btn-secondary mt-6"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-5">
                  <div>
                    <p className="mono-label mb-2">Quick Topic</p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_TOPICS.map((topic) => {
                        const selected = form.subject === topic
                        return (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, subject: topic }))}
                            className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                              selected
                                ? 'border-accent/60 bg-accent/10 text-accent'
                                : 'border-line/10 bg-bg/70 text-ink-2 hover:border-line/20 hover:text-ink'
                            }`}
                          >
                            {topic}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mono-label mb-2 block">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder="Your name"
                        value={form.name}
                        onChange={set('name')}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="mono-label mb-2 block">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        required
                        type="email"
                        maxLength={160}
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={set('email')}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="mono-label mb-2 block">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      required
                      minLength={3}
                      maxLength={200}
                      placeholder="Network & Infrastructure Role, consulting, or technical inquiry"
                      value={form.subject}
                      onChange={set('subject')}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mono-label mb-2 block">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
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

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <a
                      href={`mailto:${s.social_email}`}
                      className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-ink-2"
                    >
                      <Mail size={13} /> Prefer direct email? {s.social_email}
                    </a>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary disabled:opacity-60"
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
