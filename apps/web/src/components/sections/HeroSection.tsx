'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight, ChevronRight, FileText, Mail, MapPin } from 'lucide-react'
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
    { value: s.hero_stat1_value, label: s.hero_stat1_label },
    { value: s.hero_stat2_value, label: s.hero_stat2_label },
    { value: s.hero_stat3_value, label: s.hero_stat3_label },
    { value: s.hero_stat4_value, label: s.hero_stat4_label },
  ]

  return (
    <section id="top" className="hero-ambient relative border-b border-line/10 pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="wrap">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Primary identity & positioning */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
              className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted"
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
                  <span className="text-ok">{s.hero_available_text}</span>
                </>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease }}
              className="display text-5xl font-semibold text-ink sm:text-6xl lg:text-[4.5rem]"
            >
              {s.hero_name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease }}
              className="mt-4 font-display text-xl font-medium tracking-tight text-ink-2 sm:text-2xl"
            >
              {s.hero_role} <span className="text-muted">—</span>{' '}
              <span className="text-ink">{s.hero_employer}</span>
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-[17px]"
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

          {/* Interactive Infrastructure Stack Specification Panel */}
          {layers.length > 0 && (
            <motion.aside
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease }}
              className="infra-panel rounded-lg p-5 sm:p-6 lg:col-span-5"
              aria-label="Infrastructure architecture stack"
            >
              <div className="mb-4 flex items-center justify-between border-b border-line/10 pb-3">
                <span className="mono-label text-ink-2">Infrastructure Stack</span>
                <span className="font-mono text-[11px] text-accent">
                  L{layers.length}–L1 // PROD
                </span>
              </div>

              <div className="space-y-1.5" role="tablist" aria-label="Infrastructure layers">
                {layers.map((layer, idx) => {
                  const selected = idx === activeLayer
                  return (
                    <button
                      key={layer.title}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveLayer(idx)}
                      className={`group flex w-full items-center justify-between rounded-md px-3.5 py-2.5 text-left transition-all ${
                        selected
                          ? 'bg-bg/95 text-ink ring-1 ring-line/15'
                          : 'bg-transparent text-ink-2 hover:bg-bg/50 hover:text-ink'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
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
                      <ChevronRight
                        size={14}
                        className={`shrink-0 transition-transform ${
                          selected ? 'translate-x-0.5 text-accent' : 'text-muted group-hover:text-ink-2'
                        }`}
                      />
                    </button>
                  )
                })}
              </div>

              {current && (
                <div className="mt-4 rounded-md border border-line/10 bg-bg/80 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                    {current.stack}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">
                    {current.summary}
                  </p>
                </div>
              )}
            </motion.aside>
          )}
        </div>

        {/* Key metrics bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease }}
          className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line/10 bg-line/10 md:mt-20 md:grid-cols-4"
        >
          {stats.map((st, idx) => (
            <div key={idx} className="bg-surface px-5 py-5 sm:px-6 sm:py-6">
              <p className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {st.value}
              </p>
              <p className="mt-1.5 font-mono text-[11px] text-muted">{st.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
