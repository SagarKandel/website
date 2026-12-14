'use client'

import { ArrowUpRight, Github } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { useList } from '@/lib/content'

type Project = {
  id: string; title: string; description: string; tech: string[]
  github?: string | null; demo?: string | null; featured: boolean; order: number; category?: string
}

const p = (id: string, title: string, category: string, description: string, tech: string[], featured = false, extra: Partial<Project> = {}): Project =>
  ({ id, title, category, description, tech, featured, order: 0, github: null, demo: null, ...extra })

const fallback: Project[] = [
  p('f1', '100 Gbps Studio Network Fabric', 'Network', 'A spine-leaf 100 GbE fabric carrying render farm traffic, on-set DIT feeds and inter-facility WAN — LACP, ECMP and sub-millisecond failover for hundreds of artists.', ['100GbE', 'QSFP28', 'OSPF', 'LACP', 'ECMP', 'Spine-Leaf'], true),
  p('f2', 'Dark Fibre WAN with CWDM/DWDM', 'WAN', 'Dedicated 10G/100G inter-site bandwidth over dark fibre with wavelength multiplexing and optical monitoring — no ISP in the path.', ['Dark Fibre', 'CWDM', 'DWDM', 'OTDR'], true),
  p('f3', 'ISP-level BGP & Leased Lines', 'Routing', 'Full-table BGP peering at ISP interconnects with route policy, AS-path manipulation and community tagging, plus cross-connect and DCC provisioning.', ['BGP', 'OSPF', 'Route Policy', 'Cross-Connect'], true),
  p('o1', 'Fortigate HA Firewall Estate', 'Security', 'Active-passive clusters with DPI, IPS/IDS, IPsec and SSL VPN.', ['Fortigate', 'HA', 'IPsec', 'SSL VPN']),
  p('o2', 'Proxmox VE + Ceph Cluster', 'Virtualisation', 'HA hypervisor cluster with live migration and distributed storage.', ['Proxmox VE', 'Ceph', 'KVM', 'ZFS']),
  p('o3', 'Self-hosted LLM Inference', 'AI', 'Ollama and vLLM on bare-metal GPU nodes for internal tools.', ['Ollama', 'vLLM', 'Open WebUI', 'Docker']),
  p('o4', 'This website', 'Web', 'Next.js front end with an Express + Postgres CMS and analytics behind it.', ['Next.js', 'Express', 'PostgreSQL', 'Prisma'], false, { github: 'https://github.com/SagarKandel/website' }),
]

export default function ProjectsSection() {
  const items = useList<Project>('/content/projects', fallback)
  const sorted = [...items].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)

  return (
    <section id="projects" className="bg-paper py-28 md:py-40">
      <div className="wrap">
        <SectionHead index="04" label="Projects" title={<>Things I&apos;ve <em className="text-accent">built.</em></>} />

        <div className="border-t border-line/15">
          {sorted.map((proj, i) => {
            const link = proj.demo || proj.github
            return (
              <Reveal key={proj.id} delay={Math.min(i, 4) * 0.04}>
                <article className="group border-b border-line/15 py-8 md:py-10">
                  <div className="grid items-baseline gap-4 md:grid-cols-12">
                    <span className="font-mono text-xs text-muted md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="display text-3xl transition-all duration-700 group-hover:translate-x-3 group-hover:text-accent md:col-span-8 md:text-5xl">
                      {proj.title}
                      {proj.featured && <span className="ml-3 align-middle text-xl text-sun">✺</span>}
                    </h3>
                    <div className="flex items-center gap-4 md:col-span-3 md:justify-end">
                      <span className="label">{proj.category || proj.tech[0]}</span>
                      {proj.github && (
                        <a href={proj.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="text-ink-2 hover:text-ink">
                          <Github size={16} />
                        </a>
                      )}
                      {link && (
                        <a href={link} target="_blank" rel="noopener noreferrer" aria-label="Open project" className="text-ink-2 hover:text-accent">
                          <ArrowUpRight size={18} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr]">
                    <div className="overflow-hidden">
                      <div className="grid gap-4 pt-5 md:grid-cols-12">
                        <p className="max-w-2xl leading-relaxed text-ink-2 md:col-span-7 md:col-start-2">{proj.description}</p>
                        <p className="label leading-loose md:col-span-4 md:text-right">{proj.tech.join('  ·  ')}</p>
                      </div>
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
