'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { useSiteContent } from '@/lib/content'

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
}

function parseMonthYear(input?: string | null): Date | null {
  if (!input) return null
  const m = input.trim().match(/^([a-z]{3,9})\s+(\d{4})$/i)
  if (m) {
    const mon = MONTHS[m[1].slice(0, 3).toLowerCase()]
    if (mon !== undefined) return new Date(Number(m[2]), mon, 1)
  }
  const y = input.trim().match(/(\d{4})/)
  return y ? new Date(Number(y[1]), 0, 1) : null
}

function formatTenure(startDate: string, endDate?: string | null): string | null {
  const start = parseMonthYear(startDate)
  if (!start) return null
  const end = endDate ? parseMonthYear(endDate) : new Date()
  if (!end) return null
  const totalMonths = Math.max(
    1,
    (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1
  )
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  if (years > 0 && months > 0) return `${years} yr${years > 1 ? 's' : ''} ${months} mo`
  if (years > 0) return `${years} yr${years > 1 ? 's' : ''}`
  return `${months} mo`
}

const DEFAULT_VISIBLE = 5

export default function ExperienceSection() {
  const { experience } = useSiteContent()
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const sorted = [...experience].sort((a, b) => a.order - b.order)

  return (
    <section id="experience" className="border-b border-line/10 bg-surface py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          index="03"
          label="Professional Experience"
          title="6+ years operating enterprise & studio infrastructure."
          subtitle="Hands-on engineering ownership across multi-vendor networking, AWS hybrid cloud architecture, high-availability virtualisation, security operations, and L3 ITIL escalations."
        />

        <div className="relative pl-6 md:pl-10">
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-[7px] top-6 w-px bg-line/15 md:left-[11px]"
          />

          <div className="space-y-6">
            {sorted.map((exp, idx) => {
              const isCurrent = !exp.endDate
              const tenure = formatTenure(exp.startDate, exp.endDate)
              const bullets = exp.description
                .split('\n')
                .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
                .filter(Boolean)
              const isExpanded = Boolean(expanded[exp.id])
              const hasMore = bullets.length > DEFAULT_VISIBLE
              const visibleBullets = isExpanded ? bullets : bullets.slice(0, DEFAULT_VISIBLE)

              return (
                <Reveal key={exp.id} delay={idx * 0.05} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[22px] top-8 h-3 w-3 rounded-full border-2 md:-left-[34px] ${
                      isCurrent
                        ? 'border-accent bg-accent'
                        : 'border-line/35 bg-bg'
                    }`}
                  />

                  <article className="infra-panel-hover rounded-2xl p-6 sm:p-8">
                    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                      <div className="lg:col-span-4">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-2">
                          <span>
                            {exp.startDate} —{' '}
                            <span className={isCurrent ? 'text-accent' : 'text-ink-2'}>
                              {exp.endDate || 'Present'}
                            </span>
                          </span>
                          {tenure && <span className="text-muted">· {tenure}</span>}
                        </div>

                        <div className="mt-4 flex items-start gap-3.5">
                          <BrandLogo name={exp.company} logoUrl={exp.logoUrl} size="md" />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="display text-xl font-semibold text-ink">
                                {exp.role}
                              </h3>
                              {isCurrent && (
                                <span className="rounded-md border border-accent/35 bg-[#12211C] px-2 py-0.5 font-mono text-xs font-medium text-accent">
                                  Current
                                </span>
                              )}
                            </div>

                            <p className="mt-1 font-display text-base font-medium text-accent">
                              {exp.company}
                            </p>
                            {exp.location && (
                              <p className="mt-0.5 text-xs text-muted">{exp.location}</p>
                            )}
                          </div>
                        </div>

                        {exp.tech.length > 0 && (
                          <div className="mt-5 flex flex-wrap gap-1.5">
                            {exp.tech.map((t) => (
                              <span key={t} className="tech-chip">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="border-t border-line/10 pt-6 lg:col-span-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                        <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
                          Key Engineering Achievements &amp; Ownership
                        </p>
                        <ul className="space-y-3">
                          {visibleBullets.map((b, bi) => (
                            <li
                              key={bi}
                              className="flex gap-3 text-sm leading-relaxed text-ink-2"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                              />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>

                        {hasMore && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpanded((prev) => ({ ...prev, [exp.id]: !prev[exp.id] }))
                            }
                            aria-expanded={isExpanded}
                            className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line/12 bg-bg px-3.5 py-1.5 text-xs font-medium text-accent transition-colors hover:border-accent/40"
                          >
                            <span>
                              {isExpanded
                                ? 'Show fewer achievements'
                                : `Show ${bullets.length - DEFAULT_VISIBLE} more engineering highlights`}
                            </span>
                            <ChevronDown
                              size={14}
                              className={`transition-transform duration-200 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
