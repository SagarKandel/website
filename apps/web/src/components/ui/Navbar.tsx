'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { trackResume, useSettings } from '@/lib/content'
import { useSydneyClock } from '@/components/ui/Reveal'

export default function Navbar() {
  const s = useSettings()
  const sydneyTime = useSydneyClock()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    s.show_about !== 'false' && { href: '#profile', label: 'Profile' },
    s.show_experience !== 'false' && { href: '#experience', label: 'Experience' },
    s.show_skills !== 'false' && { href: '#skills', label: 'Capabilities' },
    s.show_projects !== 'false' && { href: '#projects', label: 'Architecture' },
    (s.show_certifications !== 'false' || s.show_education !== 'false') && {
      href: '#credentials',
      label: 'Credentials',
    },
    s.show_contact !== 'false' && { href: '#contact', label: 'Contact' },
  ].filter(Boolean) as { href: string; label: string }[]

  const initials = s.hero_name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const resumeHref = s.resume_url?.trim() || '/resume'
  const isExternalResume = /^https?:\/\//.test(resumeHref)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-line/10 bg-bg/85 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a href="#top" className="group flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded border border-line/15 bg-panel font-mono text-xs font-semibold text-accent transition-colors group-hover:border-accent/50">
            {initials || 'SK'}
          </span>
          <div className="leading-tight">
            <span className="block font-display text-sm font-semibold tracking-tight text-ink">
              {s.hero_name}
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-wider text-muted sm:block">
              SYD {sydneyTime || '--:--'} AEST
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-xs font-medium tracking-wide text-ink-2 transition-colors hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isExternalResume ? (
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackResume}
              className="btn-secondary px-3.5 py-1.5 text-xs"
            >
              Résumé <ArrowUpRight size={13} />
            </a>
          ) : (
            <Link
              href={resumeHref}
              onClick={trackResume}
              className="btn-secondary px-3.5 py-1.5 text-xs"
            >
              Résumé <ArrowUpRight size={13} />
            </Link>
          )}
          <a href="#contact" className="btn-primary px-3.5 py-1.5 text-xs">
            Contact
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          className="inline-flex h-9 w-9 items-center justify-center rounded border border-line/15 bg-panel/70 text-ink lg:hidden"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-b border-line/10 bg-surface/95 backdrop-blur-md lg:hidden">
          <div className="wrap flex flex-col gap-1 py-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded px-3 py-2.5 text-sm text-ink-2 transition-colors hover:bg-panel hover:text-ink"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-3 flex gap-3 border-t border-line/10 pt-3">
              {isExternalResume ? (
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackResume()
                    setOpen(false)
                  }}
                  className="btn-secondary flex-1 py-2 text-xs"
                >
                  Résumé <ArrowUpRight size={13} />
                </a>
              ) : (
                <Link
                  href={resumeHref}
                  onClick={() => {
                    trackResume()
                    setOpen(false)
                  }}
                  className="btn-secondary flex-1 py-2 text-xs"
                >
                  Résumé <ArrowUpRight size={13} />
                </Link>
              )}
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="btn-primary flex-1 py-2 text-xs"
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
