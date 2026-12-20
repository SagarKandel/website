'use client'

import { useMemo, useState } from 'react'
import {
  Activity,
  Cloud,
  Film,
  Network,
  Search,
  Server,
  Shield,
  X,
} from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'

interface SkillCategoryGroup {
  id: string
  category: string
  tier: 'core' | 'supporting'
  tierLabel: string
  summary: string
  icon: typeof Network
  primary: string[]
  secondary: string[]
}

// Reorganised into 6 clear categories — FortiGate listed under Enterprise Networking ONLY (no duplication)
const SKILL_CATEGORIES: SkillCategoryGroup[] = [
  {
    id: 'enterprise-networking',
    category: 'Enterprise Networking',
    tier: 'core',
    tierLabel: 'Core Infrastructure',
    summary: 'Multi-vendor L2/L3 switching, dynamic routing, perimeter firewalls, and inter-office WAN connectivity.',
    icon: Network,
    primary: ['BGP', 'OSPF', 'EIGRP', 'FortiGate', 'Cisco', 'Brocade'],
    secondary: ['Dell', 'MikroTik', 'FS', 'VLANs', 'Routing & Switching', 'IPSec / L2TP VPN'],
  },
  {
    id: 'cloud-hybrid',
    category: 'Cloud & Hybrid Infrastructure',
    tier: 'core',
    tierLabel: 'Core Infrastructure',
    summary: 'Multi-region AWS architecture, private Equinix SY4 Direct Connect fabrics, and hybrid studio-to-cloud workloads.',
    icon: Cloud,
    primary: ['AWS', 'Direct Connect', 'Transit Gateway', 'VPC', 'Amazon FSx'],
    secondary: ['Microsoft Azure', 'Hybrid Infrastructure', 'Amazon S3', 'Security Groups'],
  },
  {
    id: 'virtualisation-storage',
    category: 'Virtualisation & Storage',
    tier: 'core',
    tierLabel: 'Core Infrastructure',
    summary: 'High-availability hypervisor clusters paired with ZFS, S3-compatible object tiers, and Windows storage estates.',
    icon: Server,
    primary: ['Proxmox VE', 'VMware ESXi', 'Hyper-V', 'TrueNAS', 'ZFS'],
    secondary: ['MinIO', 'Storage Spaces', 'OpenMediaVault', 'RAID', 'SCVMM'],
  },
  {
    id: 'security-identity',
    category: 'Security & Identity',
    tier: 'core',
    tierLabel: 'Core Infrastructure',
    summary: 'Zero-trust port access control, unified Microsoft directory/SSO governance, and real-time SIEM visibility.',
    icon: Shield,
    primary: ['Active Directory', 'Microsoft Entra ID', '802.1X', 'NPS', 'Wazuh SIEM'],
    secondary: ['SSO', 'Group Policy', 'Enterprise DNS & DHCP', 'ITIL Incident Response'],
  },
  {
    id: 'automation-observability',
    category: 'Automation & Observability',
    tier: 'supporting',
    tierLabel: 'Operations & Tooling',
    summary: 'Scripting, workflow automation, source-of-truth IPAM/DCIM documentation, and fleet telemetry.',
    icon: Activity,
    primary: ['Python', 'PowerShell', 'Bash', 'NetBox', 'LibreNMS'],
    secondary: ['n8n', 'Cloudflare', 'NinjaOne / ManageEngine RMM', 'Ollama'],
  },
  {
    id: 'media-entertainment',
    category: 'Media & Entertainment Infrastructure',
    tier: 'supporting',
    tierLabel: 'Production Domain',
    summary: 'High-throughput VFX studio pipelines, render orchestration, and multi-OS creative workstation systems.',
    icon: Film,
    primary: ['AYON', 'AWS Thinkbox Deadline', 'Creative Production Infrastructure'],
    secondary: ['Houdini', 'Maya', 'Nuke', 'Flame', 'Floating License Servers'],
  },
]

export default function SkillsSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [query, setQuery] = useState('')

  const categories = useMemo(() => ['All', ...SKILL_CATEGORIES.map((c) => c.category)], [])

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SKILL_CATEGORIES.filter((group) => {
      if (selectedCategory !== 'All' && group.category !== selectedCategory) return false
      if (!q) return true
      const haystack = [
        group.category,
        group.summary,
        ...group.primary,
        ...group.secondary,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    }).map((group) => {
      if (!q || group.category.toLowerCase().includes(q)) return group
      return {
        ...group,
        primary: group.primary.filter((s) => s.toLowerCase().includes(q)),
        secondary: group.secondary.filter((s) => s.toLowerCase().includes(q)),
      }
    })
  }, [selectedCategory, query])

  return (
    <section id="expertise" className="border-b border-line/10 bg-surface py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          index="01"
          label="Technical Expertise"
          title="Core infrastructure domains & production tooling."
          subtitle="Structured by architectural priority — core networking, AWS hybrid cloud, virtualisation, and security at the foundation, supported by automation, observability, and VFX production systems."
        />

        {/* Search & Filter Controls */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AWS, BGP, Proxmox…"
              aria-label="Search technical skills and infrastructure domains"
              className="input-field min-h-[40px] pl-10 pr-10 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear skills search"
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter technical expertise by category"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-accent text-[#0B0D10] font-semibold'
                      : 'border border-line/12 bg-panel text-ink-2 hover:border-line/25 hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        {visibleGroups.length === 0 ? (
          <div className="infra-panel rounded-2xl p-10 text-center">
            <p className="text-sm text-ink-2">
              No technologies matched <span className="font-mono text-accent">&ldquo;{query}&rdquo;</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setSelectedCategory('All')
              }}
              className="btn-secondary mt-4 min-h-[36px] text-xs"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {visibleGroups.map((group, idx) => {
              const Icon = group.icon
              const isCore = group.tier === 'core'

              return (
                <Reveal key={group.id} delay={Math.min(idx, 4) * 0.04}>
                  <article
                    className={`flex h-full flex-col rounded-2xl border p-6 transition-colors ${
                      isCore
                        ? 'border-accent/25 bg-panel hover:border-accent/45'
                        : 'border-line/10 bg-panel/75 hover:border-line/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                            isCore
                              ? 'border-accent/30 bg-accent/10 text-accent'
                              : 'border-line/12 bg-bg text-ink-2'
                          }`}
                        >
                          <Icon size={18} />
                        </span>
                        <div>
                          <p
                            className={`font-mono text-xs uppercase tracking-wider ${
                              isCore ? 'text-accent' : 'text-muted'
                            }`}
                          >
                            {group.tierLabel}
                          </p>
                          <h3 className="display mt-0.5 text-lg font-semibold text-ink">
                            {group.category}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-ink-2">
                      {group.summary}
                    </p>

                    <div className="mt-5 space-y-2.5 pt-1">
                      {group.primary.length > 0 && (
                        <ul className="flex flex-wrap gap-2" aria-label={`Primary ${group.category} skills`}>
                          {group.primary.map((tech) => (
                            <li
                              key={tech}
                              className={`inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-xs font-medium ${
                                isCore
                                  ? 'border-accent/35 bg-[#12211C] text-ink'
                                  : 'border-line/15 bg-bg text-ink'
                              }`}
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      )}

                      {group.secondary.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5" aria-label={`Additional ${group.category} tools`}>
                          {group.secondary.map((tech) => (
                            <li
                              key={tech}
                              className="inline-flex items-center rounded-md border border-line/10 bg-bg/70 px-2.5 py-1 font-mono text-xs text-ink-2"
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
