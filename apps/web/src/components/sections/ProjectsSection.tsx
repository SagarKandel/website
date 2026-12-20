'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Github } from 'lucide-react'
import { ease, Reveal, SectionHead } from '@/components/ui/Reveal'
import { BrandLogo } from '@/components/ui/BrandLogo'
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
    <section id="projects" className="border-b border-black/[0.06] bg-white py-24 md:py-32">
      <div className="wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead
            index="04"
            label="Selected Work"
            title="Key infrastructure & cloud deployments."
            subtitle="Production systems architected for reliability, clean routing, security governance, and creative studio performance."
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
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-ink text-white shadow-sm'
                        : 'border border-black/[0.08] bg-surface text-ink-2 hover:border-black/15 hover:text-ink'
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
                <article className="infra-panel-hover flex h-full flex-col rounded-3xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <BrandLogo
                        name={proj.category || proj.title}
                        hint={`${proj.title} ${proj.tech.join(' ')}`}
                        logoUrl={proj.logoUrl}
                        size="sm"
                      />
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-accent">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                          {proj.category || 'Infrastructure'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {proj.featured && (
                        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                          Featured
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
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-accent transition-opacity hover:opacity-80"
                          >
                            <span>
                              {isExpanded ? 'Hide architecture details' : 'Read architecture details'}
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
                          } rounded-2xl bg-surface px-4 py-3 font-mono text-[11px] font-medium text-ink`}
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
