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
  'AWS / Cloud Infrastructure',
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
    <section id="contact" className="border-b border-black/[0.06] bg-surface py-24 md:py-32">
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
            <div className="infra-panel flex h-full flex-col rounded-3xl p-6 sm:p-7">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                Direct Channels
              </p>

              <div className="divide-y divide-black/[0.06]">
                <div className="flex items-center justify-between gap-3 pb-4">
                  <a href={`mailto:${s.social_email}`} className="group min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Email
                    </p>
                    <p className="mt-1 truncate text-sm font-medium text-ink transition-colors group-hover:text-accent">
                      {s.social_email}
                    </p>
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label="Copy email address"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/10 bg-surface px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:border-black/20 hover:text-accent"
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
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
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
                <div className="rounded-2xl bg-surface p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Location & Work Rights
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">{s.hero_location}</p>
                  <p className="mt-0.5 text-xs text-ink-2">{s.hero_work_rights}</p>
                  {s.hero_available === 'true' && (
                    <p className="mt-2 text-xs font-semibold text-ok">{s.hero_available_text}</p>
                  )}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Inquiry Form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="infra-panel rounded-3xl p-6 sm:p-8">
              {sent ? (
                <div className="py-10 text-center">
                  <CheckCircle2 size={40} className="mx-auto text-ok" />
                  <h3 className="display mt-4 text-2xl font-semibold text-ink">
                    Message sent
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">
                    Thanks for reaching out. Your message has been received and I&apos;ll get back to you within 24–48 hours.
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
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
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
                            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                              selected
                                ? 'bg-accent text-white shadow-sm'
                                : 'border border-black/[0.08] bg-surface text-ink-2 hover:border-black/15 hover:text-ink'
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
                      <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-ink">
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
                    <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-medium text-ink">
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
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-ink">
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
                      className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-ink"
                    >
                      <Mail size={13} /> Or email {s.social_email}
                    </a>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary px-6 py-2.5 disabled:opacity-60"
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
