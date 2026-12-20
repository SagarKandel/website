'use client'

import { Globe2, Mountain, Plane, Server } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import TravelMap from '@/components/ui/TravelMap'
import { useSettings } from '@/lib/content'

const INTEREST_CARDS = [
  {
    icon: Plane,
    eyebrow: 'Aviation & Aircraft',
    title: 'Widebody Engineering & Plane Spotting',
    description:
      'Long-time admirer of commercial aerospace engineering — particularly the Airbus A350 XWB, A380-800, and the Boeing 747 — and the quiet clarity of cruising above the clouds.',
    tag: 'Airbus A350 · A380 · B747',
  },
  {
    icon: Globe2,
    eyebrow: 'Travel & Exploration',
    title: 'Asia-Pacific Footprint',
    description:
      'Born in Bharatpur, Chitwan (Nepal) and based in Sydney (Australia), with travels spanning New Zealand, Singapore, Japan, Hong Kong, and Shenzhen.',
    tag: '7 Destinations Explored',
  },
  {
    icon: Mountain,
    eyebrow: 'Mountains & Hiking',
    title: 'Alpine Trails & Reset',
    description:
      'Growing up with the Himalayas nearby shaped a lasting appreciation for mountain trails, Blue Mountains ridges, and quiet high-altitude perspective away from the terminal.',
    tag: 'Himalayas · Blue Mountains · NZ',
  },
  {
    icon: Server,
    eyebrow: 'Home Lab & Open Source',
    title: 'Self-Hosting & FOSS',
    description:
      'Maintaining a personal Proxmox, ZFS, NetBox, Wazuh, and local AI home lab — fuelled by specialty coffee and a strong belief in open-source tooling.',
    tag: 'Proxmox · ZFS · FOSS · Coffee',
  },
]

export default function BeyondSection() {
  const s = useSettings()

  return (
    <section id="beyond" className="border-b border-line/10 bg-bg py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          index="06"
          label="Personal Interests"
          title="Beyond Infrastructure"
          subtitle="A concise look at what keeps me curious outside enterprise networks and production racks."
        />

        {/* 4 Compact Dark Charcoal Interest Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {INTEREST_CARDS.map((card, i) => {
            const Icon = card.icon
            return (
              <Reveal key={card.title} delay={i * 0.04}>
                <article className="infra-panel-hover flex h-full flex-col rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-[#12211C] text-accent">
                      <Icon size={18} />
                    </span>
                    <span className="font-mono text-xs text-muted">{card.eyebrow}</span>
                  </div>
                  <h3 className="display mt-4 text-base font-semibold text-ink">
                    {card.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">
                    {card.description}
                  </p>
                  <p className="mt-4 border-t border-line/10 pt-3 font-mono text-xs text-muted">
                    {card.tag}
                  </p>
                </article>
              </Reveal>
            )
          })}
        </div>

        {/* Compact On-Demand Satellite Travel Map (0 map tiles on initial load) */}
        <Reveal delay={0.06} className="mt-8">
          <TravelMap placesRaw={s.travel_places} />
        </Reveal>
      </div>
    </section>
  )
}
