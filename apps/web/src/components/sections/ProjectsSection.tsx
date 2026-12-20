'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { ArchitectureDiagram } from '@/components/ui/ArchitectureDiagram'
import { CASE_STUDIES } from '@/lib/caseStudies'

export default function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<string>('All')

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(CASE_STUDIES.map((cs) => cs.category)))],
    []
  )

  const visible =
    activeCategory === 'All'
      ? CASE_STUDIES
      : CASE_STUDIES.filter((cs) => cs.category === activeCategory)

  return (
    <section id="projects" className="border-b border-line/10 bg-bg py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead
            index="02"
            label="Engineering Case Studies"
            title="Production infrastructure & cloud architecture."
            subtitle="Detailed architectural case studies with sanitised topologies, implementation methodology, engineering trade-offs, and verified operational scope."
          />

          <div
            className="mb-10 flex flex-wrap gap-2 lg:mb-14"
            role="tablist"
            aria-label="Filter case studies by domain"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-accent text-[#0B0D10] font-semibold'
                      : 'border border-line/12 bg-panel text-ink-2 hover:border-line/25 hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {visible.map((cs, idx) => {
            const isLead = activeCategory === 'All' && idx === 0

            return (
              <Reveal
                key={cs.slug}
                delay={Math.min(idx, 4) * 0.04}
                className={isLead ? 'lg:col-span-2' : ''}
              >
                <article className="infra-panel-hover flex h-full flex-col rounded-2xl p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                      {String(idx + 1).padStart(2, '0')} · {cs.category}
                    </span>
                    {cs.featured && (
                      <span className="rounded-md border border-accent/30 bg-[#12211C] px-2.5 py-0.5 font-mono text-xs text-accent">
                        Core Case Study
                      </span>
                    )}
                  </div>

                  <div className={isLead ? 'mt-4 grid gap-6 lg:grid-cols-12 lg:items-center' : 'mt-4 flex flex-1 flex-col'}>
                    <div className={isLead ? 'lg:col-span-5' : 'flex-1'}>
                      <h3 className="display text-xl font-semibold text-ink sm:text-2xl">
                        <Link
                          href={`/projects/${cs.slug}/`}
                          className="transition-colors hover:text-accent"
                        >
                          {cs.title}
                        </Link>
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-ink-2">
                        {cs.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {cs.keyStack.map((tech) => (
                          <span key={tech} className="tech-chip">
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6">
                        <Link
                          href={`/projects/${cs.slug}/`}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-accent/35 bg-[#12211C] px-4 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-[#0B0D10]"
                        >
                          <span>Read full case study</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>

                    {isLead && (
                      <div className="lg:col-span-7">
                        <ArchitectureDiagram type={cs.diagram} title={cs.title} />
                      </div>
                    )}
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
