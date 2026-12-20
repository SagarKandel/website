'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  Cloud,
  Film,
  Network,
  Search,
  Server,
  Shield,
  X,
} from 'lucide-react'
import { ease, Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSiteContent } from '@/lib/content'

const DOMAIN_ICONS = [Network, Cloud, Shield, Server, Activity, Film]

interface ArchLayer {
  title: string
  stack: string
  summary: string
}

function parseLayers(raw: string): ArchLayer[] {
  return raw
    .split('\n')
    .map((line) => line.split('|').map((p) => p.trim()))
    .filter(([title]) => Boolean(title))
    .map(([title, stack = '', summary = '']) => ({ title, stack, summary }))
}

export default function SkillsSection() {
  const { settings, skills } = useSiteContent()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [query, setQuery] = useState('')
  const [activeLayer, setActiveLayer] = useState(0)

  const specialisms = settings.specialisms
    .split('\n')
    .map((line) => line.split('|').map((x) => x.trim()))
    .filter(([title]) => Boolean(title))

  const layers = useMemo(() => parseLayers(settings.arch_layers), [settings.arch_layers])
  const currentLayer = layers[activeLayer] ?? layers[0]
  const currentChips = currentLayer
    ? currentLayer.stack
        .split(/[,·&]/)
        .map((t) => t.trim())
        .filter(Boolean)
    : []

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
    <section id="what-i-do" className="border-b border-black/[0.06] bg-surface py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="01"
          label="What I Do"
          title="End-to-end infrastructure, engineered to stay out of the way."
          subtitle="From physical L2/L3 switching and multi-region AWS Direct Connect fabrics to FortiGate security, clustered storage, and VFX studio operations."
        />

        {/* 6 Crisp Apple-style "What I Do" Capability Cards */}
        {specialisms.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {specialisms.map(([title, desc], i) => {
              const Icon = DOMAIN_ICONS[i % DOMAIN_ICONS.length]
              return (
                <Reveal key={title} delay={(i % 3) * 0.05}>
                  <div className="infra-panel-hover flex h-full flex-col rounded-3xl p-7">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/[0.09] text-accent">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <h3 className="display mt-5 text-lg font-semibold text-ink">
                      {title}
                    </h3>
                    {desc && (
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
                        {desc}
                      </p>
                    )}
                  </div>
                </Reveal>
              )
            })}
          </div>
        )}

        {/* Fluid Interactive Infrastructure Stack Explorer */}
        {layers.length > 0 && (
          <Reveal delay={0.08} className="mt-14">
            <div className="infra-panel rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                    Infrastructure Stack
                  </p>
                  <h3 className="display mt-1 text-2xl font-semibold text-ink">
                    How the layers connect in production.
                  </h3>
                </div>

                {/* Apple Segmented Control Tabs */}
                <div
                  className="inline-flex flex-wrap gap-1 rounded-2xl bg-surface p-1.5"
                  role="tablist"
                  aria-label="Infrastructure stack layers"
                >
                  {layers.map((layer, idx) => {
                    const active = idx === activeLayer
                    return (
                      <button
                        key={layer.title}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveLayer(idx)}
                        className={`relative rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                          active ? 'text-ink' : 'text-ink-2 hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="stack-segment-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-xl bg-white shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{layer.title}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {currentLayer && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentLayer.title}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease }}
                    className="mt-6 rounded-2xl bg-surface/80 p-6"
                  >
                    <p className="max-w-3xl text-base leading-relaxed text-ink">
                      {currentLayer.summary}
                    </p>
                    {currentChips.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {currentChips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full border border-black/[0.06] bg-white px-3 py-1 font-mono text-[11px] font-medium text-ink-2 shadow-2xs"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </Reveal>
        )}

        {/* Searchable & Filterable Technical Matrix */}
        {categories.length > 0 && (
          <div id="skills" className="mt-16">
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                  Technical Depth
                </p>
                <h3 className="display mt-1 text-2xl font-semibold text-ink sm:text-3xl">
                  Skills & toolset.
                </h3>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-64">
                  <Search
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search AWS, BGP, Cisco…"
                    aria-label="Filter technical skills"
                    className="input-field rounded-full py-2 pl-9 pr-9 text-xs"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear skill search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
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
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'bg-ink text-white shadow-sm'
                            : 'border border-black/[0.08] bg-white text-ink-2 hover:border-black/15 hover:text-ink'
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
              <div className="infra-panel rounded-3xl p-10 text-center">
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
                    <div className="infra-panel h-full rounded-3xl p-6 sm:p-7">
                      <div className="mb-5 flex items-center justify-between border-b border-black/[0.06] pb-3.5">
                        <h4 className="font-display text-base font-semibold text-ink">
                          {category}
                        </h4>
                        <span className="rounded-full bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted">
                          {list.length}
                        </span>
                      </div>
                      <ul className="space-y-4">
                        {[...list]
                          .sort((a, b) => a.order - b.order)
                          .map((sk, idx) => (
                            <li key={sk.id}>
                              <div className="flex items-baseline justify-between gap-3">
                                <span className="text-sm font-medium text-ink">{sk.name}</span>
                                <span className="font-mono text-[11px] text-muted">
                                  {sk.level}%
                                </span>
                              </div>
                              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface">
                                <motion.div
                                  className="h-full rounded-full bg-accent"
                                  initial={query || selectedCategory !== 'All' ? false : { width: 0 }}
                                  animate={{ width: `${sk.level}%` }}
                                  transition={{ duration: 0.55, delay: query ? 0 : 0.04 + idx * 0.025, ease }}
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
