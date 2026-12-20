'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  ArrowRight,
  Award,
  Briefcase,
  Check,
  Copy,
  Cpu,
  FileText,
  FolderGit2,
  Mail,
  Plane,
  Search,
  User,
  X,
} from 'lucide-react'
import { trackResume, useSiteContent } from '@/lib/content'

interface CommandItem {
  id: string
  group: 'Navigation' | 'Quick Actions' | 'Skills & Credentials'
  title: string
  subtitle?: string
  keywords?: string
  icon: any
  run: () => void
}

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const router = useRouter()
  const { settings, skills, certifications } = useSiteContent()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const items = useMemo<CommandItem[]>(() => {
    const jumpTo = (hash: string) => {
      onClose()
      const el = document.querySelector(hash)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        window.location.hash = hash
      }
    }

    const nav: CommandItem[] = [
      {
        id: 'nav-expertise',
        group: 'Navigation',
        title: 'Technical Expertise & Skills',
        subtitle: 'Enterprise Networking, AWS Cloud, Virtualisation, Security, Automation & M&E',
        keywords: 'skills stack protocols bgp ospf cisco aws proxmox fortigate truenas',
        icon: Cpu,
        run: () => jumpTo('#expertise'),
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        title: 'Projects & Engineering Case Studies',
        subtitle: 'AWS render farm, Direct Connect SY4, SYD–AKL L2, Proxmox HA & Wazuh SIEM',
        keywords: 'projects network storage vfx siem equinix sy4 case studies',
        icon: FolderGit2,
        run: () => jumpTo('#projects'),
      },
      {
        id: 'nav-experience',
        group: 'Navigation',
        title: 'Professional Experience',
        subtitle: 'Blockhead VFX & Tangelo Services (6+ years)',
        keywords: 'work career jobs history timeline',
        icon: Briefcase,
        run: () => jumpTo('#experience'),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        title: 'About Me',
        subtitle: 'Bharatpur, Nepal → Sydney, Australia · Home lab & open source',
        keywords: 'about bio summary languages sydney bharatpur nepal homelab',
        icon: User,
        run: () => jumpTo('#about'),
      },
      {
        id: 'nav-credentials',
        group: 'Navigation',
        title: 'Certifications, Membership & Education',
        subtitle: 'AWS, Fortinet NSE 1–3, ACS (AIT), Victoria University, TAFE NSW',
        keywords: 'certifications degrees honors golden key tafe acs',
        icon: Award,
        run: () => jumpTo('#credentials'),
      },
      {
        id: 'nav-beyond',
        group: 'Navigation',
        title: 'Beyond Infrastructure',
        subtitle: 'Aviation (A350/A380/747), travel map, mountains & home lab',
        keywords: 'planes airbus a350 a380 boeing 747 mountains homelab open source travel map nepal new zealand singapore japan hong kong shenzhen china',
        icon: Plane,
        run: () => jumpTo('#beyond'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        title: 'Contact & Direct Inquiry',
        subtitle: settings.hero_available_text,
        keywords: 'email hire message linkedin github',
        icon: Mail,
        run: () => jumpTo('#contact'),
      },
    ]

    const actions: CommandItem[] = [
      {
        id: 'act-resume',
        group: 'Quick Actions',
        title: 'View Latest Résumé PDF',
        subtitle: 'Open in-site PDF viewer & download',
        keywords: 'cv pdf download print resume',
        icon: FileText,
        run: () => {
          trackResume()
          onClose()
          router.push('/resume')
        },
      },
      {
        id: 'act-copy-email',
        group: 'Quick Actions',
        title: `Copy Email (${settings.social_email})`,
        subtitle: 'Copy direct contact email to clipboard',
        keywords: 'mail contact address clipboard',
        icon: copiedEmail ? Check : Copy,
        run: () => {
          navigator.clipboard?.writeText(settings.social_email)
          setCopiedEmail(true)
          toast.success(`Copied ${settings.social_email}`)
          setTimeout(() => {
            setCopiedEmail(false)
            onClose()
          }, 500)
        },
      },
    ]

    const skillItems: CommandItem[] = skills.map((sk) => ({
      id: `sk-${sk.id}`,
      group: 'Skills & Credentials',
      title: sk.name,
      subtitle: sk.category,
      keywords: `${sk.category} skill tech`,
      icon: Cpu,
      run: () => jumpTo('#what-i-do'),
    }))

    const certItems: CommandItem[] = certifications.map((c) => ({
      id: `cert-${c.id}`,
      group: 'Skills & Credentials',
      title: c.name,
      subtitle: `${c.issuer} · ${c.issuedDate}`,
      keywords: `${c.issuer} ${c.credentialId || ''} certification`,
      icon: Award,
      run: () => jumpTo('#credentials'),
    }))

    return [...nav, ...actions, ...certItems, ...skillItems]
  }, [settings, skills, certifications, copiedEmail, router, onClose])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return items.filter((i) => i.group !== 'Skills & Credentials')
    }
    return items
      .filter((i) => {
        const hay = `${i.title} ${i.subtitle || ''} ${i.keywords || ''}`.toLowerCase()
        return hay.includes(q)
      })
      .slice(0, 12)
  }, [items, query])

  useEffect(() => {
    setSelected(0)
  }, [query, open])

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelected((s) => (filtered.length ? (s + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelected((s) => (filtered.length ? (s - 1 + filtered.length) % filtered.length : 0))
      } else if (e.key === 'Enter' && filtered[selected]) {
        e.preventDefault()
        filtered[selected].run()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, filtered, selected, onClose])

  const grouped = useMemo(() => {
    const map: Record<string, CommandItem[]> = {}
    for (const item of filtered) {
      ;(map[item.group] ||= []).push(item)
    }
    return Object.entries(map)
  }, [filtered])

  let flatIndex = -1

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-line/15 bg-panel shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line/10 px-4 py-3.5">
              <Search size={16} className="shrink-0 text-muted" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sections, skills (AWS, BGP, FortiGate, Proxmox)…"
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-bg hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {grouped.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-muted">
                  No matching sections, skills, or credentials for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                grouped.map(([groupName, list]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <p className="px-3 py-1.5 font-mono text-xs font-medium uppercase tracking-widest text-muted">
                      {groupName}
                    </p>
                    <div className="space-y-0.5">
                      {list.map((item) => {
                        flatIndex += 1
                        const idx = flatIndex
                        const isSelected = idx === selected
                        const Icon = item.icon
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setSelected(idx)}
                            onClick={item.run}
                            className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                              isSelected ? 'bg-bg text-ink' : 'text-ink-2 hover:bg-bg/60'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                  isSelected ? 'bg-accent/15 text-accent' : 'bg-bg text-muted'
                                }`}
                              >
                                <Icon size={15} />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-ink">{item.title}</p>
                                {item.subtitle && (
                                  <p className="truncate text-xs text-muted">{item.subtitle}</p>
                                )}
                              </div>
                            </div>
                            <ArrowRight
                              size={14}
                              className={`shrink-0 transition-opacity ${
                                isSelected ? 'text-accent opacity-100' : 'opacity-0'
                              }`}
                            />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line/10 bg-bg/70 px-4 py-2.5 font-mono text-xs text-muted">
              <div className="flex items-center gap-3">
                <span>↑↓ navigate</span>
                <span>↵ open</span>
                <span>esc close</span>
              </div>
              <span>sagarkandel.com</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
