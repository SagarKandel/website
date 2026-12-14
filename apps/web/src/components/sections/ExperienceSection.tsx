'use client'

import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { useList } from '@/lib/content'

type Experience = {
  id: string; company: string; role: string; startDate: string
  endDate?: string | null; description: string; tech: string[]; order: number
}

const fallback: Experience[] = [
  {
    id: 's1', company: 'Blockhead VFX', role: 'Senior Systems & Network Engineer', startDate: '2019', endDate: null, order: 0,
    description: [
      'Designed and operate a 100 Gbps spine-leaf studio backbone serving render farms, on-set DIT and remote production at the same time.',
      'Engineered dark fibre WAN links with CWDM/DWDM multiplexing between facilities, removing ISP dependency for inter-site traffic.',
      'Run BGP and OSPF at ISP interconnect level — full tables, route policy, AS-path manipulation and community tagging.',
      'Built and maintain the Fortigate estate — active-passive HA, DPI policies, SSL VPN and IPsec site-to-site tunnels.',
      'Proxmox VE clusters with Ceph, and TrueNAS SCALE storage serving iSCSI, NFS and SMB to render workloads.',
      'Self-hosted AI inference with Ollama and vLLM on local GPU nodes, plus AYON / NIM pipeline and RMM fleet management.',
    ].join('\n'),
    tech: ['100GbE', 'Dark Fibre', 'CWDM/DWDM', 'BGP', 'OSPF', 'Fortigate', 'Proxmox VE', 'TrueNAS', 'ZFS', 'Docker', 'Ollama', 'AWS'],
  },
  {
    id: 's2', company: 'Victoria University', role: 'Bachelor of Information Technology', startDate: '2016', endDate: '2019', order: 1,
    description: [
      'Majored in Network and System Computing — networking, security and systems administration.',
      'Capstone: a high-availability network architecture for media production environments (Distinction).',
    ].join('\n'),
    tech: ['Network Engineering', 'Systems Admin', 'Security', 'Python', 'Linux'],
  },
]

const year = (d?: string | null) => (d ? d.match(/\d{4}/)?.[0] ?? d : 'Now')

export default function ExperienceSection() {
  const items = useList<Experience>('/content/experience', fallback)
  const sorted = [...items].sort((a, b) => a.order - b.order)

  return (
    <section id="work" className="bg-paper py-28 md:py-40">
      <div className="wrap">
        <SectionHead index="02" label="Work" title={<>Where I&apos;ve <em className="text-accent">been.</em></>} />

        <div className="border-t border-line/15">
          {sorted.map((exp, i) => {
            const current = !exp.endDate
            const bullets = exp.description.split('\n').map((b) => b.trim()).filter(Boolean)
            return (
              <Reveal key={exp.id} delay={i * 0.05}>
                <article className="group grid gap-6 border-b border-line/15 py-12 md:grid-cols-12 md:gap-10 md:py-16">
                  <div className="md:col-span-3">
                    <p className="font-mono text-sm text-ink-2">
                      {year(exp.startDate)} — <span className={current ? 'text-accent' : ''}>{year(exp.endDate)}</span>
                    </p>
                    {current && (
                      <p className="label mt-3 inline-flex items-center gap-2 text-forest">
                        <span className="h-1.5 w-1.5 animate-blink rounded-full bg-forest" /> Current
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-9">
                    <h3 className="display text-4xl transition-transform duration-700 group-hover:translate-x-2 md:text-6xl">{exp.role}</h3>
                    <p className="mt-2 font-serif text-2xl italic text-accent md:text-3xl">{exp.company}</p>

                    <ul className="mt-8 grid gap-x-10 gap-y-4 lg:grid-cols-2">
                      {bullets.map((b, j) => (
                        <li key={j} className="flex gap-3 leading-relaxed text-ink-2">
                          <span className="mt-[0.6em] h-px w-4 shrink-0 bg-accent" />
                          {b}
                        </li>
                      ))}
                    </ul>

                    {exp.tech.length > 0 && (
                      <p className="label mt-8 leading-loose">{exp.tech.join('  ·  ')}</p>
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
