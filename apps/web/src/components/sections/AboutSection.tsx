'use client'

import { motion } from 'framer-motion'
import { Compass, Cpu, Terminal } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { AustraliaFlag, NepalAustraliaBadge, NepalFlag } from '@/components/ui/CountryFlags'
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

  const journeyCards = [
    s.about_roots && {
      id: 'roots',
      icon: Compass,
      eyebrow: 'Born in Nepal · Based in Sydney',
      title: 'Where I come from',
      body: s.about_roots,
      tags: ['Bharatpur, Chitwan', 'Sydney, Australia', '6+ Years in Tech'],
    },
    s.about_it_spark && {
      id: 'spark',
      icon: Terminal,
      eyebrow: 'Curiosity · Home Lab & Open Source',
      title: 'How I got into IT & what fascinates me',
      body: s.about_it_spark,
      tags: ['Self-Hosted Lab', 'Open Source Advocate', 'Packet-to-Cloud'],
    },
  ].filter(Boolean) as {
    id: string
    icon: typeof Compass
    eyebrow: string
    title: string
    body: string
    tags: string[]
  }[]

  return (
    <section id="profile" className="border-b border-black/[0.06] bg-white py-24 md:py-32">
      <div className="wrap">
        <div className="mb-4">
          <NepalAustraliaBadge />
        </div>
        <SectionHead
          index="02"
          label="My Story & About"
          title={s.about_heading}
          subtitle="Born in Bharatpur, Chitwan (Nepal) and now based in Sydney (Australia) — architecting multi-region AWS cloud fabrics, enterprise networks, and self-hosted open-source infrastructure."
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-7">
            <Reveal>
              <div className="space-y-4 text-base leading-relaxed text-ink-2 sm:text-[17px]">
                {paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </Reveal>

            {/* Personal Roots & What Sparked My Passion for IT */}
            {journeyCards.length > 0 && (
              <div className="grid gap-5 pt-2 sm:grid-cols-2">
                {journeyCards.map((card, idx) => {
                  const Icon = card.icon
                  return (
                    <Reveal key={card.title} delay={0.06 + idx * 0.06}>
                      <motion.div
                        whileHover={{ y: -4 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                        className="infra-panel-hover flex h-full flex-col rounded-3xl p-6"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent/[0.09] text-accent">
                              <Icon size={18} strokeWidth={1.9} />
                            </span>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                              {card.eyebrow}
                            </p>
                          </div>
                          {card.id === 'roots' && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1">
                              <NepalFlag className="h-3.5 w-3" />
                              <span className="text-[10px] text-muted">→</span>
                              <AustraliaFlag className="h-3.5 w-5 rounded-[2px]" />
                            </span>
                          )}
                        </div>
                        <h3 className="display mt-4 text-lg font-semibold text-ink">
                          {card.title}
                        </h3>
                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-2">
                          {card.body}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
                          {card.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-black/[0.07] bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink-2"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    </Reveal>
                  )
                })}
              </div>
            )}

            <Reveal delay={0.12}>
              <dl className="grid grid-cols-1 gap-3.5 pt-2 sm:grid-cols-2">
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

          <div className="space-y-5 lg:col-span-5">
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

            {/* Compact Home-Lab & Open-Source Callout */}
            <Reveal delay={0.14}>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className="rounded-3xl border border-black/[0.07] bg-gradient-to-br from-surface via-white to-accent/[0.05] p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ink text-white">
                    <Cpu size={18} />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                      Self-Hosted & Open Source
                    </p>
                    <h3 className="font-display text-base font-semibold text-ink">
                      Always building in my home lab
                    </h3>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">
                  Big believer in owning your stack and learning by deploying real open-source services — from Proxmox clusters, TrueNAS ZFS, and NetBox to Wazuh SIEM, LibreNMS, MinIO, Ollama, ComfyUI, and n8n.
                </p>
              </motion.div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
