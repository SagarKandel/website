'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { ease, Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSiteContent } from '@/lib/content'

export default function SkillsSection() {
  const { settings, skills } = useSiteContent()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [query, setQuery] = useState('')

  const specialisms = settings.specialisms
    .split('\n')
    .map((line) => line.split('|').map((x) => x.trim()))
    .filter(([title]) => Boolean(title))

  const groups = useMemo(
    () =>
      skills.reduce<Record<string, typeof skills>>((acc, sk) => {
        ;(acc[sk.category] ||= []).push(sk)
        return acc
      }, {}),
    [skills]
  )

  const categories = Object.keys(groups)

  const visibleEntries = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base =
      selectedCategory === 'All'
        ? Object.entries(groups)
        : Object.entries(groups).filter(([cat]) => cat === selectedCategory)

    if (!q) return base
    return base
      .map(([cat, list]) => {
        const matchesCat = cat.toLowerCase().includes(q)
        const filtered = matchesCat
          ? list
          : list.filter((sk) => sk.name.toLowerCase().includes(q))
        return [cat, filtered] as const
      })
      .filter(([, list]) => list.length > 0)
  }, [groups, selectedCategory, query])

  return (
    <section id="skills" className="border-b border-line/10 bg-bg py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="03"
          label="Capabilities"
          title="Core infrastructure domains & technical matrix."
          subtitle="Full-stack systems engineering spanning physical network hardware, dynamic routing, virtualization, cloud, and production operations."
        />

        {/* 6 Engineering Pillars */}
        {specialisms.length > 0 && (
          <div className="grid gap-px overflow-hidden rounded-xl border border-line/10 bg-line/10 sm:grid-cols-2 lg:grid-cols-3">
            {specialisms.map(([title, desc], i) => (
              <Reveal
                key={title}
                delay={(i % 3) * 0.05}
                className="group relative bg-surface p-6 transition-colors duration-300 hover:bg-panel sm:p-7"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100"
                />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-accent">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted opacity-0 transition-opacity group-hover:opacity-100">
                    Domain
                  </span>
                </div>
                <h3 className="display mt-3 text-lg font-semibold text-ink">
                  {title}
                </h3>
                {desc && (
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
                    {desc}
                  </p>
                )}
              </Reveal>
            ))}
          </div>
        )}

        {/* Searchable & Filterable Technical Matrix */}
        {categories.length > 0 && (
          <div className="mt-16">
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="mono-label text-ink-2">Technical Proficiency Matrix</p>
                <p className="mt-1 text-xs text-muted">
                  Filter by domain or search any protocol, vendor, or platform.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-64">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search BGP, Cisco, AWS, Proxmox…"
                    aria-label="Filter technical skills"
                    className="input-field py-1.5 pl-8 pr-8 text-xs"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear skill search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {['All', ...categories].map((cat) => {
                    const active = selectedCategory === cat
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`rounded-md border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                          active
                            ? 'border-accent/60 bg-accent/10 text-accent'
                            : 'border-line/10 bg-surface text-ink-2 hover:border-line/20 hover:text-ink'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {visibleEntries.length === 0 ? (
              <div className="infra-panel rounded-xl p-10 text-center">
                <p className="text-sm text-ink-2">
                  No skills matching <span className="font-mono text-accent">&ldquo;{query}&rdquo;</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setSelectedCategory('All')
                  }}
                  className="btn-secondary mt-4 text-xs"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {visibleEntries.map(([category, list], gi) => (
                  <Reveal key={category} delay={gi * 0.05}>
                    <div className="infra-panel h-full rounded-xl p-6">
                      <div className="mb-5 flex items-center justify-between border-b border-line/10 pb-3">
                        <h3 className="font-display text-base font-semibold text-ink">
                          {category}
                        </h3>
                        <span className="font-mono text-[11px] text-muted">
                          {list.length} {list.length === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                      <ul className="space-y-4">
                        {[...list]
                          .sort((a, b) => a.order - b.order)
                          .map((sk, idx) => (
                            <li key={sk.id}>
                              <div className="flex items-baseline justify-between gap-3">
                                <span className="text-sm text-ink-2">{sk.name}</span>
                                <span className="font-mono text-[11px] text-muted">
                                  {sk.level}%
                                </span>
                              </div>
                              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg">
                                <motion.div
                                  className="h-full rounded-full bg-accent/85"
                                  initial={query || selectedCategory !== 'All' ? false : { width: 0 }}
                                  animate={{ width: `${sk.level}%` }}
                                  transition={{ duration: 0.5, delay: query ? 0 : 0.04 + idx * 0.025, ease }}
                                />
                              </div>
                            </li>
                          ))}
                      </ul>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
