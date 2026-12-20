'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight, Menu, Search, X } from 'lucide-react'
import { trackResume, useSettings } from '@/lib/content'
import { useSydneyClock } from '@/components/ui/Reveal'
import CommandPalette from '@/components/ui/CommandPalette'

export default function Navbar() {
  const s = useSettings()
  const sydneyTime = useSydneyClock()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>('')
  const closeCmd = useCallback(() => setCmdOpen(false), [])

  const links = useMemo(
    () =>
      [
        s.show_about !== 'false' && { id: 'profile', href: '#profile', label: 'Profile' },
        s.show_experience !== 'false' && { id: 'experience', href: '#experience', label: 'Experience' },
        s.show_skills !== 'false' && { id: 'skills', href: '#skills', label: 'Capabilities' },
        s.show_projects !== 'false' && { id: 'projects', href: '#projects', label: 'Architecture' },
        (s.show_certifications !== 'false' || s.show_education !== 'false') && {
          id: 'credentials',
          href: '#credentials',
          label: 'Credentials',
        },
        s.show_contact !== 'false' && { id: 'contact', href: '#contact', label: 'Contact' },
      ].filter(Boolean) as { id: string; href: string; label: string }[],
    [s]
  )

  // Scroll header elevation + active section scroll-spy
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      if (window.scrollY < 160) {
        setActiveId('')
        return
      }
      const offset = 150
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

  // Global Cmd+K / Ctrl+K listener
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
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-line/10 bg-bg/85 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <a href="#top" className="group flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded border border-line/15 bg-panel font-mono text-xs font-semibold text-accent transition-colors group-hover:border-accent/50">
              {initials || 'SK'}
            </span>
            <div className="leading-tight">
              <span className="block font-display text-sm font-semibold tracking-tight text-ink">
                {s.hero_name}
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-wider text-muted sm:block">
                SYD {sydneyTime || '--:--'} AEDT
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {links.map((l) => {
              const active = activeId === l.id
              return (
                <a
                  key={l.href}
                  href={l.href}
                  className={`relative rounded-md px-3 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                    active ? 'text-ink' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {l.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-x-3 -bottom-[17px] h-[2px] bg-accent"
                    />
                  )}
                </a>
              )
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick search"
              className="inline-flex items-center gap-2 rounded-md border border-line/12 bg-panel/60 px-2.5 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-line/25 hover:text-ink"
            >
              <Search size={12} />
              <span className="hidden xl:inline">Search</span>
              <kbd className="rounded bg-bg px-1 py-0.5 text-[10px] text-ink-2">⌘K</kbd>
            </button>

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

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick search"
              className="inline-flex h-9 w-9 items-center justify-center rounded border border-line/15 bg-panel/70 text-ink-2"
            >
              <Search size={15} />
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={open}
              className="inline-flex h-9 w-9 items-center justify-center rounded border border-line/15 bg-panel/70 text-ink"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-b border-line/10 bg-surface/95 backdrop-blur-md lg:hidden">
            <div className="wrap flex flex-col gap-1 py-4">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`rounded px-3 py-2.5 text-sm transition-colors ${
                    activeId === l.id
                      ? 'bg-panel text-accent'
                      : 'text-ink-2 hover:bg-panel hover:text-ink'
                  }`}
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

      <CommandPalette open={cmdOpen} onClose={closeCmd} />
    </>
  )
}
