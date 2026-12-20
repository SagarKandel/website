'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FileText, Menu, Search, X } from 'lucide-react'
import { trackResume, useSettings } from '@/lib/content'
import CommandPalette from '@/components/ui/CommandPalette'

export default function Navbar() {
  const s = useSettings()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>('')
  const closeCmd = useCallback(() => setCmdOpen(false), [])

  const links = useMemo(
    () =>
      [
        s.show_skills !== 'false' && { id: 'what-i-do', href: '#what-i-do', label: 'What I Do' },
        s.show_about !== 'false' && { id: 'profile', href: '#profile', label: 'About' },
        s.show_experience !== 'false' && { id: 'experience', href: '#experience', label: 'Experience' },
        s.show_projects !== 'false' && { id: 'projects', href: '#projects', label: 'Work' },
        (s.show_certifications !== 'false' || s.show_education !== 'false') && {
          id: 'credentials',
          href: '#credentials',
          label: 'Credentials',
        },
        s.show_beyond !== 'false' && { id: 'beyond', href: '#beyond', label: 'Beyond' },
        s.show_contact !== 'false' && { id: 'contact', href: '#contact', label: 'Contact' },
      ].filter(Boolean) as { id: string; href: string; label: string }[],
    [s]
  )

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20)
      if (window.scrollY < 160) {
        setActiveId('')
        return
      }
      const offset = 160
      let current = ''
      for (const l of links) {
        const el = document.getElementById(l.id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= offset) {
          current = l.id
        }
      }
      setActiveId(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [links])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-black/[0.06] bg-white/80 backdrop-blur-xl [backdrop-filter:saturate(180%)_blur(20px)]'
            : 'border-b border-transparent bg-white/40 backdrop-blur-md'
        }`}
      >
        <div className="wrap flex h-14 items-center justify-between gap-4">
          <a href="#top" className="group flex items-center gap-2.5">
            {s.brand_logo_url ? (
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-xl border border-black/[0.08] bg-white p-0.5 shadow-2xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.brand_logo_url}
                  srcSet={
                    s.brand_logo_url === '/images/brand-logo-64.webp'
                      ? '/images/brand-logo-64.webp 1x, /images/brand-logo-128.webp 2x'
                      : undefined
                  }
                  alt={`${s.hero_name} brand logo`}
                  width={28}
                  height={28}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </span>
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">
                SK
              </span>
            )}
            <span className="font-display text-sm font-semibold tracking-tight text-ink">
              {s.hero_name}
            </span>
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {links.map((l) => {
              const active = activeId === l.id
              return (
                <a
                  key={l.href}
                  href={l.href}
                  className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    active ? 'text-ink' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="apple-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-black/[0.055]"
                    />
                  )}
                  {l.label}
                </a>
              )
            })}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick search"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-surface/80 px-3 py-1.5 text-xs text-muted transition-colors hover:border-black/15 hover:text-ink"
            >
              <Search size={12} />
              <kbd className="font-mono text-[10px]">⌘K</kbd>
            </button>

            <Link
              href="/resume"
              onClick={trackResume}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface"
            >
              <FileText size={12} className="text-accent" />
              Résumé
            </Link>

            <a href="#contact" className="btn-primary px-4 py-1.5 text-xs">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick search"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-ink-2"
            >
              <Search size={14} />
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={open}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-ink"
            >
              {open ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-b border-black/[0.07] bg-white/95 backdrop-blur-xl lg:hidden">
            <div className="wrap flex flex-col gap-1 py-4">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    activeId === l.id
                      ? 'bg-surface text-accent'
                      : 'text-ink-2 hover:bg-surface hover:text-ink'
                  }`}
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-3 flex gap-2.5 border-t border-black/[0.06] pt-3">
                <Link
                  href="/resume"
                  onClick={() => {
                    trackResume()
                    setOpen(false)
                  }}
                  className="btn-secondary flex-1 py-2 text-xs"
                >
                  <FileText size={13} /> View Résumé
                </Link>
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

      <CommandPalette open={cmdOpen} onClose={closeCmd} />
    </>
  )
}
