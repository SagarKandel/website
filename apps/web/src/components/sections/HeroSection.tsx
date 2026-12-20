'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, FileText, Mail, MapPin } from 'lucide-react'
import { ease } from '@/components/ui/Reveal'
import { trackResume, useSettings } from '@/lib/content'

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

export default function HeroSection() {
  const s = useSettings()
  const layers = parseLayers(s.arch_layers)
  const [activeLayer, setActiveLayer] = useState(0)
  const current = layers[activeLayer] ?? layers[0]

  const resumeHref = s.resume_url?.trim() || '/resume'
  const isExternalResume = /^https?:\/\//.test(resumeHref)

  const stats = [
    { value: s.hero_stat1_value, label: s.hero_stat1_label, href: '#experience' },
    { value: s.hero_stat2_value, label: s.hero_stat2_label, href: '#skills' },
    { value: s.hero_stat3_value, label: s.hero_stat3_label, href: '#skills' },
    { value: s.hero_stat4_value, label: s.hero_stat4_label, href: '#credentials' },
  ]

  const stepLayer = (delta: number) => {
    if (!layers.length) return
    setActiveLayer((prev) => (prev + delta + layers.length) % layers.length)
  }

  const stackChips = current
    ? current.stack
        .split(/[,·&]/)
        .map((t) => t.trim())
        .filter(Boolean)
    : []

  return (
    <section id="top" className="hero-ambient relative border-b border-line/10 pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="wrap">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Primary identity & positioning */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
              className="mb-6 flex flex-wrap items-center gap-x-3.5 gap-y-2 font-mono text-xs text-muted"
            >
              <span className="text-accent">{s.hero_status_code}</span>
              <span className="text-line/20">/</span>
              <span className="inline-flex items-center gap-1.5 text-ink-2">
                <MapPin size={12} className="text-muted" />
                {s.hero_location}
              </span>
              {s.hero_available === 'true' && (
                <>
                  <span className="text-line/20">/</span>
                  <span className="font-medium text-ok">{s.hero_available_text}</span>
                </>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.05, ease }}
              className="display text-5xl font-semibold text-ink sm:text-6xl lg:text-[4.75rem]"
            >
              {s.hero_name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease }}
              className="mt-4 font-display text-lg font-medium tracking-tight text-ink-2 sm:text-xl"
            >
              {s.hero_role} <span className="text-muted">at</span>{' '}
              <span className="text-ink">{s.hero_employer}</span>
            </motion.p>

            {s.hero_headline && (
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.14, ease }}
                className="mt-5 max-w-2xl font-display text-2xl font-medium leading-snug tracking-tight text-ink sm:text-[1.65rem]"
              >
                {s.hero_headline}
              </motion.p>
            )}

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease }}
              className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2"
            >
              {s.hero_bio}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <a href="#contact" className="btn-primary">
                <Mail size={15} />
                {s.hero_primary_cta}
              </a>

              {isExternalResume ? (
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackResume}
                  className="btn-secondary"
                >
                  <FileText size={15} />
                  {s.hero_secondary_cta}
                  <ArrowUpRight size={14} />
                </a>
              ) : (
                <Link href={resumeHref} onClick={trackResume} className="btn-secondary">
                  <FileText size={15} />
                  {s.hero_secondary_cta}
                  <ArrowUpRight size={14} />
                </Link>
              )}

              {s.social_linkedin && (
                <a
                  href={s.social_linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost px-3 py-2.5 text-sm"
                >
                  LinkedIn <ArrowUpRight size={14} />
                </a>
              )}
              {s.social_github && (
                <a
                  href={s.social_github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost px-3 py-2.5 text-sm"
                >
                  GitHub <ArrowUpRight size={14} />
                </a>
              )}
            </motion.div>
          </div>

          {/* Interactive Infrastructure Stack Architecture Inspector */}
          {layers.length > 0 && (
            <motion.aside
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease }}
              className="infra-panel rounded-xl p-5 sm:p-6 lg:col-span-5"
              aria-label="Infrastructure architecture stack"
            >
              <div className="mb-4 flex items-center justify-between border-b border-line/10 pb-3">
                <div>
                  <span className="mono-label text-ink-2">Infrastructure Stack</span>
                  <span className="ml-2.5 font-mono text-[10px] text-accent">
                    L{layers.length}–L1 // PROD
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => stepLayer(-1)}
                    aria-label="Previous stack layer"
                    className="inline-flex h-6 w-6 items-center justify-center rounded border border-line/10 bg-bg/70 text-muted transition-colors hover:border-line/25 hover:text-ink"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLayer(1)}
                    aria-label="Next stack layer"
                    className="inline-flex h-6 w-6 items-center justify-center rounded border border-line/10 bg-bg/70 text-muted transition-colors hover:border-line/25 hover:text-ink"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>

              {/* Layer stack with architectural vertical connector spine */}
              <div className="relative pl-4" role="tablist" aria-label="Infrastructure layers">
                <span
                  aria-hidden
                  className="absolute bottom-4 left-[5px] top-4 w-px bg-line/12"
                />
                <div className="space-y-1.5">
                  {layers.map((layer, idx) => {
                    const selected = idx === activeLayer
                    return (
                      <button
                        key={layer.title}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveLayer(idx)}
                        className={`group relative flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left transition-all ${
                          selected
                            ? 'bg-bg/95 text-ink ring-1 ring-line/15'
                            : 'bg-transparent text-ink-2 hover:bg-bg/50 hover:text-ink'
                        }`}
                      >
                        {/* Spine node dot */}
                        <span
                          aria-hidden
                          className={`absolute -left-[15px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border transition-colors ${
                            selected
                              ? 'border-accent bg-accent'
                              : 'border-line/25 bg-surface group-hover:border-line/50'
                          }`}
                        />
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`font-mono text-[11px] ${
                              selected ? 'text-accent' : 'text-muted'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <span className="truncate font-display text-sm font-medium">
                            {layer.title}
                          </span>
                        </div>
                        <span className="ml-2 shrink-0 font-mono text-[10px] text-muted">
                          L{layers.length - idx}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {current && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.title}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease }}
                    className="mt-4 rounded-lg border border-line/10 bg-bg/85 p-4"
                  >
                    <p className="text-sm leading-relaxed text-ink-2">
                      {current.summary}
                    </p>
                    {stackChips.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-line/8 pt-3">
                        {stackChips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded border border-line/10 bg-surface px-2 py-0.5 font-mono text-[10px] text-accent"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </motion.aside>
          )}
        </div>

        {/* Interactive Key Metrics Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease }}
          className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/10 bg-line/10 md:mt-20 md:grid-cols-4"
        >
          {stats.map((st, idx) => (
            <a
              key={idx}
              href={st.href}
              className="group relative bg-surface px-5 py-5 transition-colors hover:bg-panel sm:px-6 sm:py-6"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {st.value}
                </p>
                <ArrowUpRight
                  size={14}
                  className="mt-1 text-muted opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100"
                />
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-muted transition-colors group-hover:text-ink-2">
                {st.label}
              </p>
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
