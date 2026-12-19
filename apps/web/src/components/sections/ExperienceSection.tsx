'use client'

import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSiteContent } from '@/lib/content'

export default function ExperienceSection() {
  const { experience } = useSiteContent()
  const sorted = [...experience].sort((a, b) => a.order - b.order)

  return (
    <section id="experience" className="border-b border-line/10 bg-surface py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="02"
          label="Experience"
          title="Production track record across MSP & VFX infrastructure."
          subtitle="Hands-on ownership of enterprise networks, hybrid servers, identity & security controls, and L3 escalations."
        />

        <div className="space-y-6">
          {sorted.map((exp, idx) => {
            const isCurrent = !exp.endDate
            const bullets = exp.description
              .split('\n')
              .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
              .filter(Boolean)

            return (
              <Reveal key={exp.id} delay={idx * 0.06}>
                <article className="infra-panel-hover rounded-lg p-6 sm:p-8">
                  <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                    {/* Left metadata column */}
                    <div className="lg:col-span-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs text-ink-2">
                          {exp.startDate} —{' '}
                          <span className={isCurrent ? 'text-accent' : 'text-ink-2'}>
                            {exp.endDate || 'Present'}
                          </span>
                        </span>
                        {isCurrent && (
                          <span className="rounded border border-ok/30 bg-ok/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ok">
                            Active
                          </span>
                        )}
                      </div>

                      <h3 className="display mt-3 text-2xl font-semibold text-ink">
                        {exp.role}
                      </h3>
                      <p className="mt-1 font-display text-base font-medium text-accent">
                        {exp.company}
                      </p>
                      {exp.location && (
                        <p className="mt-1 font-mono text-xs text-muted">{exp.location}</p>
                      )}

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

                    {/* Right responsibilities column */}
                    <div className="border-t border-line/10 pt-6 lg:col-span-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                      <ul className="space-y-3">
                        {bullets.map((b, bi) => (
                          <li
                            key={bi}
                            className="flex gap-3 text-sm leading-relaxed text-ink-2 sm:text-[15px]"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/80" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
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
