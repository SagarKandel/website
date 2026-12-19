'use client'

import { useState } from 'react'
import { ArrowUpRight, ChevronDown, Github } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSiteContent } from '@/lib/content'

export default function ProjectsSection() {
  const { projects } = useSiteContent()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const sorted = [...projects]
    .filter((p) => p.published !== false)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)

  return (
    <section id="projects" className="border-b border-line/10 bg-surface py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="04"
          label="Architecture & Work"
          title="Key infrastructure & systems deployments."
          subtitle="Production architectures engineered for high availability, clean routing, security compliance, and studio performance."
        />

        <div className="grid gap-6 lg:grid-cols-2">
          {sorted.map((proj, idx) => {
            const isExpanded = expandedId === proj.id
            return (
              <Reveal
                key={proj.id}
                delay={Math.min(idx, 4) * 0.05}
                className={proj.featured && idx === 0 ? 'lg:col-span-2' : ''}
              >
                <article className="infra-panel-hover flex h-full flex-col rounded-lg p-6 sm:p-7">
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

                  <h3 className="display mt-4 text-xl font-semibold text-ink sm:text-2xl">
                    {proj.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-ink-2 sm:text-[15px]">
                    {proj.description}
                  </p>

                  {proj.metrics && (
                    <div className="mt-4 rounded border border-line/10 bg-bg/70 px-3.5 py-2 font-mono text-[11px] text-accent">
                      {proj.metrics}
                    </div>
                  )}

                  {proj.longDesc && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : proj.id)}
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-2 transition-colors hover:text-accent"
                      >
                        <span>{isExpanded ? 'Hide architecture notes' : 'Read architecture notes'}</span>
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {isExpanded && (
                        <p className="mt-3 border-l-2 border-accent/40 pl-4 text-sm leading-relaxed text-ink-2">
                          {proj.longDesc}
                        </p>
                      )}
                    </div>
                  )}

                  {proj.tech.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-6">
                      {proj.tech.map((t) => (
                        <span key={t} className="tech-chip">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
