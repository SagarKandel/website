'use client'

import { motion } from 'framer-motion'
import { ease, Reveal, SectionHead } from '@/components/ui/Reveal'
import { useList, useSettings } from '@/lib/content'

type Skill = { id: string; name: string; category: string; level: number; order: number }

const s = (id: string, category: string, name: string, level: number, order: number): Skill => ({ id, category, name, level, order })

const fallback: Skill[] = [
  s('a1', 'Network Engineering', '100 GbE switching & routing', 95, 0),
  s('a2', 'Network Engineering', 'BGP / OSPF', 92, 1),
  s('a3', 'Network Engineering', 'Dark fibre / CWDM / DWDM', 88, 2),
  s('a4', 'Network Engineering', 'Fortigate design & HA', 90, 3),
  s('a5', 'Network Engineering', 'IPsec / SSL VPN', 88, 4),
  s('b1', 'Systems & Virtualisation', 'Proxmox VE clustering', 90, 0),
  s('b2', 'Systems & Virtualisation', 'Linux administration', 92, 1),
  s('b3', 'Systems & Virtualisation', 'TrueNAS / ZFS', 88, 2),
  s('b4', 'Systems & Virtualisation', 'Docker / Portainer', 90, 3),
  s('b5', 'Systems & Virtualisation', 'Ceph storage', 82, 4),
  s('c1', 'Cloud, AI & Automation', 'AWS (SAA-C03)', 82, 0),
  s('c2', 'Cloud, AI & Automation', 'Ollama / vLLM', 85, 1),
  s('c3', 'Cloud, AI & Automation', 'RMM & deployment', 88, 2),
  s('c4', 'Cloud, AI & Automation', 'Python / Bash', 78, 3),
  s('c5', 'Cloud, AI & Automation', 'AYON / NIM pipeline', 85, 4),
]

export default function SkillsSection() {
  const settings = useSettings()
  const skills = useList<Skill>('/content/skills', fallback)

  const specialisms = settings.specialisms
    .split('\n')
    .map((line) => line.split('|').map((x) => x.trim()))
    .filter(([title]) => title)

  const groups = skills.reduce<Record<string, Skill[]>>((acc, sk) => {
    (acc[sk.category] ||= []).push(sk)
    return acc
  }, {})

  return (
    <section id="craft" className="py-28 md:py-40">
      <div className="wrap">
        <SectionHead index="03" label="Craft" title={<>What I <em className="text-accent">do.</em></>} />

        <div className="grid border-t border-line/15 sm:grid-cols-2 lg:grid-cols-3">
          {specialisms.map(([title, desc], i) => (
            <Reveal key={title} delay={(i % 3) * 0.08}>
              <div className="group h-full border-b border-line/15 py-10 pr-8 transition-colors duration-500">
                <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-4 font-serif text-3xl leading-tight transition-transform duration-500 group-hover:translate-x-1.5">{title}</h3>
                {desc && <p className="mt-3 leading-relaxed text-ink-2">{desc}</p>}
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-24 grid gap-14 md:grid-cols-3">
          {Object.entries(groups).map(([category, list], gi) => (
            <Reveal key={category} delay={gi * 0.1}>
              <h3 className="font-serif text-3xl italic">{category}</h3>
              <ul className="mt-6 space-y-5">
                {[...list].sort((a, b) => a.order - b.order).map((sk, i) => (
                  <li key={sk.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-ink-2">{sk.name}</span>
                      <span className="font-mono text-xs text-muted">{sk.level}</span>
                    </div>
                    <div className="mt-2 h-px w-full bg-line/15">
                      <motion.div
                        className="h-px bg-accent"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${sk.level}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.4, delay: 0.2 + i * 0.06, ease }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
