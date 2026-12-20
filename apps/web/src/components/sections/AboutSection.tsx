'use client'

import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSettings } from '@/lib/content'

export default function AboutSection() {
  const s = useSettings()

  const paragraphs = s.about_story
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)

  const principles = s.about_principles
    .split('\n')
    .map((line) => line.split('|').map((x) => x.trim()))
    .filter(([title]) => Boolean(title))

  const specs = [
    { label: 'Current Employer', value: s.about_currently },
    { label: 'Role', value: s.about_role },
    { label: 'Experience', value: s.about_experience },
    { label: 'Work Rights', value: s.hero_work_rights },
    { label: 'Education', value: s.about_education },
    { label: 'Languages', value: s.about_languages },
  ]

  return (
    <section id="profile" className="border-b border-black/[0.06] bg-white py-24 md:py-32">
      <div className="wrap">
        <SectionHead index="02" label="About" title={s.about_heading} />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Reveal>
              <div className="space-y-5 text-base leading-relaxed text-ink-2 sm:text-[17px]">
                {paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <dl className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {specs.map((item) => (
                  <div key={item.label} className="rounded-2xl bg-surface px-5 py-4">
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-ink">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.08}>
              <div className="infra-panel rounded-3xl p-7">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                  How I Work
                </p>
                <div className="divide-y divide-black/[0.06]">
                  {principles.map(([title, desc], i) => (
                    <div key={title} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs font-semibold text-accent">
                          0{i + 1}
                        </span>
                        <h3 className="font-display text-base font-semibold text-ink">
                          {title}
                        </h3>
                      </div>
                      {desc && (
                        <p className="mt-1.5 pl-7 text-sm leading-relaxed text-ink-2">
                          {desc}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
