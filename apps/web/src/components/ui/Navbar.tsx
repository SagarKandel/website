'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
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
        s.show_skills !== 'false' && { id: 'expertise', href: '#expertise', label: 'Expertise' },
        s.show_projects !== 'false' && { id: 'projects', href: '#projects', label: 'Projects' },
        s.show_experience !== 'false' && { id: 'experience', href: '#experience', label: 'Experience' },
        s.show_about !== 'false' && { id: 'about', href: '#about', label: 'About' },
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
      setScrolled(window.scrollY > 16)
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
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
          scrolled
            ? 'border-line/10 bg-[#0B0D10]/95 backdrop-blur-md'
            : 'border-transparent bg-[#0B0D10]/80 backdrop-blur-sm'
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <a href="#top" className="group flex min-h-[36px] items-center gap-2.5">
            {s.brand_logo_url ? (
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-line/15 bg-panel p-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.brand_logo_url}
                  srcSet={
                    s.brand_logo_url === '/images/brand-logo-64.webp'
                      ? '/images/brand-logo-64.webp 1x, /images/brand-logo-128.webp 2x'
                      : undefined
                  }
                  alt={`${s.hero_name} monogram`}
                  width={28}
                  height={28}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </span>
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/30 bg-panel font-mono text-xs font-semibold text-accent">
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
                  aria-current={active ? 'location' : undefined}
                  className={`inline-flex min-h-[36px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-panel text-accent'
                      : 'text-ink-2 hover:bg-panel/60 hover:text-ink'
                  }`}
                >
                  {l.label}
                </a>
              )
            })}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick navigation search"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line/12 bg-panel px-3 text-xs text-ink-2 transition-colors hover:border-line/25 hover:text-ink"
            >
              <Search size={13} aria-hidden="true" />
              <kbd aria-hidden="true" className="font-mono text-xs">⌘K</kbd>
            </button>

            <Link
              href="/resume/"
              onClick={trackResume}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line/15 bg-panel px-3.5 text-xs font-medium text-ink transition-colors hover:border-line/30"
            >
              <FileText size={13} className="text-accent" />
              Résumé
            </Link>

            <a href="#contact" className="btn-primary min-h-[36px] px-4 py-1.5 text-xs">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick navigation search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line/15 bg-panel text-ink-2 hover:text-ink"
            >
              <Search size={16} />
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={open}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line/15 bg-panel text-ink"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {open && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-line/10 bg-[#0B0D10] lg:hidden"
          >
            <div className="wrap flex flex-col gap-1 py-4">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium transition-colors ${
                    activeId === l.id
                      ? 'bg-panel text-accent'
                      : 'text-ink-2 hover:bg-panel hover:text-ink'
                  }`}
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-3 flex gap-2.5 border-t border-line/10 pt-3">
                <Link
                  href="/resume/"
                  onClick={() => {
                    trackResume()
                    setOpen(false)
                  }}
                  className="btn-secondary flex-1 py-2 text-xs"
                >
                  <FileText size={14} /> View Résumé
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
          </nav>
        )}
      </header>

      <CommandPalette open={cmdOpen} onClose={closeCmd} />
    </>
  )
}
