'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Camera,
  Cloud,
  Coffee,
  Code2,
  Mountain,
  Plane,
  Server,
} from 'lucide-react'
import { ease, Reveal, SectionHead } from '@/components/ui/Reveal'
import TravelMap from '@/components/ui/TravelMap'
import { useSettings } from '@/lib/content'

interface AircraftSpec {
  id: string
  manufacturer: string
  model: string
  badge: string
  tagline: string
  summary: string
  specs: { label: string; value: string }[]
}

const FAVORITE_AIRCRAFT: AircraftSpec[] = [
  {
    id: 'a350',
    manufacturer: 'Airbus',
    model: 'A350 XWB',
    badge: 'Personal #1',
    tagline: 'Carbon-composite quietness & sweeping wingtips.',
    summary:
      'My absolute favourite widebody to fly and spot — whisper-quiet Rolls-Royce Trent XWB engines, iconic curved sharklets, crisp cockpit avionics, and effortless ultra-long-haul range.',
    specs: [
      { label: 'Class', value: 'Twin-Engine Widebody' },
      { label: 'Cruise', value: 'Mach 0.85 · FL410' },
      { label: 'Range', value: 'Up to 18,000 km' },
    ],
  },
  {
    id: 'a380',
    manufacturer: 'Airbus',
    model: 'A380-800',
    badge: 'Personal Favourite',
    tagline: 'The double-deck engineering marvel of the skies.',
    summary:
      'Nothing compares to watching an A380 rotate gracefully off the runway or settling into its remarkably quiet cabin — pure aerospace scale and engineering ambition.',
    specs: [
      { label: 'Class', value: 'Full Double-Deck Quad' },
      { label: 'Wingspan', value: '79.75 m' },
      { label: 'Vibe', value: 'Whisper-Quiet Giant' },
    ],
  },
  {
    id: 'b747',
    manufacturer: 'Boeing',
    model: '747',
    badge: 'Timeless Love',
    tagline: 'Forever love for the Queen of the Skies.',
    summary:
      'Even as a die-hard Airbus fan, you simply have to love the Boeing 747 — that unmistakable upper-deck hump silhouette sparked generations of aviation dreamers.',
    specs: [
      { label: 'Nickname', value: 'Queen of the Skies' },
      { label: 'Engines', value: '4 × High-Bypass' },
      { label: 'Status', value: 'Aviation Icon' },
    ],
  },
]

const HOBBIES = [
  {
    icon: Camera,
    eyebrow: 'Aviation',
    title: 'Plane Spotting',
    description:
      'Spending time near runways watching widebodies rotate, tracking long-haul routes, and admiring aerospace engineering up close — especially Airbus A350s, A380s, and classic 747s.',
    pill: 'SYD · SIN · HND · HKG',
  },
  {
    icon: Mountain,
    eyebrow: 'Peace Zone',
    title: 'Mountains & Alpine Trails',
    description:
      'Raised in Nepal with the Himalayas on the horizon, mountains remain my ultimate reset button — crisp air, quiet ridges, and perspective far away from alerts and dashboards.',
    pill: 'Himalayas · Blue Mountains · NZ',
  },
  {
    icon: Coffee,
    eyebrow: 'Daily Fuel',
    title: 'Coffee Lover',
    description:
      'Specialty espresso, Sydney flat whites, and Tokyo pour-overs. Good coffee is the unofficial fuel behind clean BGP tables, calm incident triage, and late-night lab builds.',
    pill: 'Coffee = Fuel',
  },
  {
    icon: Server,
    eyebrow: 'Home Lab & FOSS',
    title: 'Self-Hosting & Open Source',
    description:
      'Big believer in open-source software and running my own self-hosted lab — Proxmox, Linux, TrueNAS ZFS, NetBox, Wazuh SIEM, LibreNMS, MinIO, Ollama, and n8n.',
    pill: 'Proxmox · Linux · FOSS',
  },
]

export default function BeyondSection() {
  const s = useSettings()
  const [selectedPlane, setSelectedPlane] = useState<string>('a350')
  const currentPlane =
    FAVORITE_AIRCRAFT.find((a) => a.id === selectedPlane) ?? FAVORITE_AIRCRAFT[0]

  return (
    <section id="beyond" className="border-b border-black/[0.06] bg-white py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="06"
          label="Beyond the Rack"
          title={s.beyond_heading}
          subtitle={s.beyond_subtitle}
        />

        {/* Signature "Above the Clouds" Interactive Aviation Feature */}
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] border border-black/[0.07] bg-gradient-to-br from-[#F2F8FF] via-[#FFFFFF] to-[#EAF3FF] p-6 shadow-[0_8px_32px_rgba(0,113,227,0.06)] sm:p-8 lg:p-10">
            {/* Gentle Drifting Ambient Sky Clouds */}
            <motion.div
              aria-hidden
              animate={{ x: [0, 18, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -right-12 -top-10 text-accent/[0.07]"
            >
              <Cloud size={180} strokeWidth={1.2} />
            </motion.div>
            <motion.div
              aria-hidden
              animate={{ x: [0, -14, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute bottom-4 right-1/3 text-accent/[0.05]"
            >
              <Cloud size={120} strokeWidth={1.2} />
            </motion.div>

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-white/80 px-3.5 py-1 text-xs font-semibold text-accent shadow-2xs backdrop-blur-md">
                  <Plane size={13} /> Cloud in Tech × Above the Clouds
                </span>

                <h3 className="display mt-4 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {s.beyond_cloud_quote}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-ink-2 sm:text-[15px]">
                  There&apos;s something poetic about architecting multi-region cloud infrastructure during the week and finding pure joy cruising at 41,000 feet above real clouds — especially aboard an Airbus widebody.
                </p>

                {/* Apple Segmented Fleet Switcher */}
                <div
                  className="mt-6 inline-flex flex-wrap gap-1 rounded-2xl border border-black/[0.06] bg-white/85 p-1.5 shadow-2xs"
                  role="tablist"
                  aria-label="Favourite aircraft"
                >
                  {FAVORITE_AIRCRAFT.map((plane) => {
                    const active = plane.id === selectedPlane
                    return (
                      <button
                        key={plane.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedPlane(plane.id)}
                        className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                          active ? 'text-white' : 'text-ink-2 hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="aircraft-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-ink shadow-sm"
                          />
                        )}
                        <span className="relative z-10">
                          {plane.manufacturer} {plane.model}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Interactive Aircraft Spec Card */}
              <div className="lg:col-span-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPlane.id}
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.98 }}
                    transition={{ duration: 0.28, ease }}
                    className="rounded-3xl border border-black/[0.07] bg-white/90 p-6 shadow-sm backdrop-blur-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                          {currentPlane.manufacturer}
                        </p>
                        <h4 className="display text-2xl font-bold text-ink">
                          {currentPlane.model}
                        </h4>
                      </div>
                      <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                        {currentPlane.badge}
                      </span>
                    </div>

                    {/* Subtle animated flight-level visual strip */}
                    <div className="relative mt-4 flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#EFF6FF] via-[#F8FAFC] to-[#EFF6FF] px-4 py-3">
                      <span className="font-mono text-[10px] font-semibold text-muted">
                        FL410
                      </span>
                      <div className="relative h-px flex-1 border-t border-dashed border-accent/35">
                        <motion.span
                          key={`jet-${currentPlane.id}`}
                          initial={{ left: '6%', opacity: 0 }}
                          animate={{ left: '84%', opacity: 1 }}
                          transition={{ duration: 1.15, ease }}
                          className="absolute -top-2.5 text-accent"
                        >
                          <Plane size={18} className="rotate-45" />
                        </motion.span>
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-accent">
                        ABOVE CLOUDS
                      </span>
                    </div>

                    <p className="mt-4 text-sm font-medium text-ink">
                      {currentPlane.tagline}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                      {currentPlane.summary}
                    </p>

                    <div className="mt-5 grid grid-cols-3 gap-2.5">
                      {currentPlane.specs.map((sp) => (
                        <div key={sp.label} className="rounded-2xl bg-surface px-3 py-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                            {sp.label}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-ink">{sp.value}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 4 Hobbies & Extra-Curricular Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOBBIES.map((hobby, i) => {
            const Icon = hobby.icon
            return (
              <Reveal key={hobby.title} delay={i * 0.05}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="infra-panel-hover group flex h-full flex-col rounded-3xl p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/[0.09] text-accent transition-transform duration-300 group-hover:scale-110">
                      <Icon size={20} strokeWidth={1.85} />
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                      {hobby.eyebrow}
                    </span>
                  </div>
                  <h3 className="display mt-4 text-lg font-semibold text-ink">
                    {hobby.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">
                    {hobby.description}
                  </p>
                  <div className="mt-4 pt-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 font-mono text-[11px] font-medium text-ink-2">
                      {hobby.icon === Server && <Code2 size={11} className="text-accent" />}
                      {hobby.pill}
                    </span>
                  </div>
                </motion.div>
              </Reveal>
            )
          })}
        </div>

        {/* Interactive Asia-Pacific Travel Map */}
        <Reveal delay={0.08} className="mt-10">
          <TravelMap placesRaw={s.travel_places} />
        </Reveal>
      </div>
    </section>
  )
}
