'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { ArrowUpRight } from 'lucide-react'
import { Reveal } from '@/components/ui/Reveal'
import { API, useSettings } from '@/lib/content'

const empty = { name: '', email: '', subject: '', message: '' }

export default function ContactSection() {
  const s = useSettings()
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`${API}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setSent(true)
      setForm(empty)
      toast.success("Message sent — I'll be in touch soon.")
    } catch {
      toast.error(`Something went wrong. Email me at ${s.social_email}`)
    } finally {
      setLoading(false)
    }
  }

  const socials = [
    { label: 'Email', href: `mailto:${s.social_email}`, value: s.social_email },
    { label: 'LinkedIn', href: s.social_linkedin, value: s.social_linkedin.replace(/^https?:\/\/(www\.)?/, '') },
    { label: 'GitHub', href: s.social_github, value: s.social_github.replace(/^https?:\/\/(www\.)?/, '') },
  ]

  return (
    <section id="contact" className="py-28 md:py-40">
      <div className="wrap">
        <Reveal>
          <p className="label mb-10"><span className="text-accent">05</span> — Say hi</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="display text-[clamp(4rem,13vw,12rem)]">
            Let&apos;s <em className="text-accent">talk.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <a href={`mailto:${s.social_email}`} className="link-underline mt-6 inline-block font-serif text-3xl italic md:text-5xl">
            {s.social_email}
          </a>
        </Reveal>

        <div className="mt-20 grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="space-y-8">
              {socials.map((x) => (
                <a key={x.label} href={x.href} target={x.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                  className="group block border-b border-line/15 pb-4">
                  <p className="label mb-1">{x.label}</p>
                  <p className="flex items-center justify-between gap-3 text-lg">
                    <span className="truncate">{x.value}</span>
                    <ArrowUpRight size={18} className="shrink-0 text-muted transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" />
                  </p>
                </a>
              ))}
              <p className="label">{s.hero_location} · {s.hero_timezone}</p>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
            {sent ? (
              <div className="py-10">
                <p className="display text-5xl">Thank you<span className="text-accent">.</span></p>
                <p className="mt-4 text-lg text-ink-2">Your message landed. I&apos;ll reply as soon as I can.</p>
                <button onClick={() => setSent(false)} className="btn-line mt-8">Send another</button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-8">
                <div className="grid gap-8 sm:grid-cols-2">
                  <input required className="field" placeholder="Your name" value={form.name} onChange={set('name')} aria-label="Your name" />
                  <input required type="email" className="field" placeholder="Email address" value={form.email} onChange={set('email')} aria-label="Email address" />
                </div>
                <input required className="field" placeholder="What's it about?" value={form.subject} onChange={set('subject')} aria-label="Subject" />
                <textarea required rows={4} className="field resize-none" placeholder="Tell me a little more…" value={form.message} onChange={set('message')} aria-label="Message" />
                <button type="submit" disabled={loading} className="btn-ink disabled:opacity-60">
                  {loading ? 'Sending…' : 'Send message'} <ArrowUpRight size={15} />
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
