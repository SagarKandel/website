'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Github } from 'lucide-react'
import { ease, Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSiteContent } from '@/lib/content'

export default function ProjectsSection() {
  const { projects } = useSiteContent()
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>('All')

  const sorted = useMemo(
    () =>
      [...projects]
        .filter((p) => p.published !== false)
        .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order),
    [projects]
  )

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(sorted.map((p) => p.category || 'Infrastructure')))],
    [sorted]
  )

  const visible =
    activeCategory === 'All'
      ? sorted
      : sorted.filter((p) => (p.category || 'Infrastructure') === activeCategory)

  return (
    <section id="projects" className="border-b border-line/10 bg-surface py-24 md:py-32">
      <div className="wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead
            index="04"
            label="Architecture & Work"
            title="Key infrastructure & systems deployments."
            subtitle="Production architectures engineered for high availability, clean routing, security compliance, and studio performance."
          />

          {categories.length > 2 && (
            <div className="mb-10 flex flex-wrap gap-1.5 lg:mb-16">
              {categories.map((cat) => {
                const active = activeCategory === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-md border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                      active
                        ? 'border-accent/60 bg-accent/10 text-accent'
                        : 'border-line/10 bg-bg/70 text-ink-2 hover:border-line/20 hover:text-ink'
                    }`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {visible.map((proj, idx) => {
            const isExpanded = expandedId === proj.id
            const isLeadCard = activeCategory === 'All' && proj.featured && idx === 0

            return (
              <Reveal
                key={proj.id}
                delay={Math.min(idx, 4) * 0.05}
                className={isLeadCard ? 'lg:col-span-2' : ''}
              >
                <article className="infra-panel-hover flex h-full flex-col rounded-xl p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-accent">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="mono-label text-ink-2">
                        {proj.category || 'Infrastructure'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {proj.featured && (
                        <span className="rounded border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                          Core System
                        </span>
                      )}
                      {proj.github && (
                        <a
                          href={proj.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${proj.title} GitHub repository`}
                          className="text-muted transition-colors hover:text-ink"
                        >
                          <Github size={16} />
                        </a>
                      )}
                      {proj.demo && (
                        <a
                          href={proj.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${proj.title}`}
                          className="text-muted transition-colors hover:text-accent"
                        >
                          <ArrowUpRight size={17} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className={isLeadCard ? 'mt-4 grid gap-6 lg:grid-cols-12' : 'mt-4'}>
                    <div className={isLeadCard ? 'lg:col-span-7' : ''}>
                      <h3 className="display text-xl font-semibold text-ink sm:text-2xl">
                        {proj.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-ink-2 sm:text-[15px]">
                        {proj.description}
                      </p>

                      {proj.longDesc && (
                        <div className="mt-4">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : proj.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-2 transition-colors hover:text-accent"
                          >
                            <span>
                              {isExpanded ? 'Hide architecture notes' : 'Read architecture notes'}
                            </span>
                            <ChevronDown
                              size={14}
                              className={`transition-transform duration-200 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25, ease }}
                                className="overflow-hidden"
                              >
                                <p className="mt-3 border-l-2 border-accent/40 pl-4 text-sm leading-relaxed text-ink-2">
                                  {proj.longDesc}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>

                    <div className={isLeadCard ? 'flex flex-col justify-between lg:col-span-5' : ''}>
                      {proj.metrics && (
                        <div
                          className={`${
                            isLeadCard ? '' : 'mt-4'
                          } rounded-lg border border-line/10 bg-bg/75 px-3.5 py-2.5 font-mono text-[11px] text-accent`}
                        >
                          {proj.metrics}
                        </div>
                      )}

                      {proj.tech.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {proj.tech.map((t) => (
                            <span key={t} className="tech-chip">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
