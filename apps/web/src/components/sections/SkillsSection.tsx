'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ease, Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSiteContent } from '@/lib/content'

export default function SkillsSection() {
  const { settings, skills } = useSiteContent()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const specialisms = settings.specialisms
    .split('\n')
    .map((line) => line.split('|').map((x) => x.trim()))
    .filter(([title]) => Boolean(title))

  const groups = skills.reduce<Record<string, typeof skills>>((acc, sk) => {
    ;(acc[sk.category] ||= []).push(sk)
    return acc
  }, {})

  const categories = Object.keys(groups)
  const visibleEntries =
    selectedCategory === 'All'
      ? Object.entries(groups)
      : Object.entries(groups).filter(([cat]) => cat === selectedCategory)

  return (
    <section id="skills" className="border-b border-line/10 bg-bg py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="03"
          label="Capabilities"
          title="Core infrastructure domains & technical matrix."
          subtitle="Full-stack systems engineering spanning physical network hardware, dynamic routing, virtualization, cloud, and production operations."
        />

        {/* 6 Engineering Pillars */}
        {specialisms.length > 0 && (
          <div className="grid gap-px overflow-hidden rounded-lg border border-line/10 bg-line/10 sm:grid-cols-2 lg:grid-cols-3">
            {specialisms.map(([title, desc], i) => (
              <Reveal key={title} delay={(i % 3) * 0.05} className="bg-surface p-6 sm:p-7">
                <span className="font-mono text-xs text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="display mt-3 text-lg font-semibold text-ink">
                  {title}
                </h3>
                {desc && (
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
                    {desc}
                  </p>
                )}
              </Reveal>
            ))}
          </div>
        )}

        {/* Filterable Technical Matrix */}
        {categories.length > 0 && (
          <div className="mt-16">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <p className="mono-label text-ink-2">Technical Proficiency Matrix</p>
              <div className="flex flex-wrap gap-2">
                {['All', ...categories].map((cat) => {
                  const active = selectedCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-md border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                        active
                          ? 'border-accent/60 bg-accent/10 text-accent'
                          : 'border-line/10 bg-surface text-ink-2 hover:border-line/20 hover:text-ink'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {visibleEntries.map(([category, list], gi) => (
                <Reveal key={category} delay={gi * 0.05}>
                  <div className="infra-panel h-full rounded-lg p-6">
                    <div className="mb-5 flex items-center justify-between border-b border-line/10 pb-3">
                      <h3 className="font-display text-base font-semibold text-ink">
                        {category}
                      </h3>
                      <span className="font-mono text-[11px] text-muted">
                        {list.length} items
                      </span>
                    </div>
                    <ul className="space-y-4">
                      {[...list]
                        .sort((a, b) => a.order - b.order)
                        .map((sk, idx) => (
                          <li key={sk.id}>
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="text-sm text-ink-2">{sk.name}</span>
                              <span className="font-mono text-[11px] text-muted">
                                {sk.level}%
                              </span>
                            </div>
                            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-bg">
                              <motion.div
                                className="h-full rounded-full bg-accent/85"
                                initial={{ width: 0 }}
                                whileInView={{ width: `${sk.level}%` }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.9, delay: 0.08 + idx * 0.04, ease }}
                              />
                            </div>
                          </li>
                        ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
