'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'

export function getApiBase(): string {
  if (typeof window !== 'undefined') {
    const override = window.localStorage.getItem('sk_api_url_override')?.trim()
    if (override) return override.replace(/\/+$/, '')
  }
  return (process.env.NEXT_PUBLIC_API_URL || 'https://api.sagarkandel.com').trim().replace(/\/+$/, '')
}

export const API = (process.env.NEXT_PUBLIC_API_URL || 'https://api.sagarkandel.com').trim().replace(/\/+$/, '')

// ── Shared Types ──────────────────────────────────────────────────────────────

export interface ExperienceItem {
  id: string
  company: string
  role: string
  location?: string | null
  startDate: string
  endDate?: string | null
  description: string
  tech: string[]
  order: number
}

export interface SkillItem {
  id: string
  name: string
  category: string
  level: number
  order: number
}

export interface ProjectItem {
  id: string
  title: string
  category: string
  description: string
  longDesc?: string | null
  metrics?: string | null
  tech: string[]
  github?: string | null
  demo?: string | null
  featured: boolean
  published: boolean
  order: number
}

export interface CertificationItem {
  id: string
  name: string
  issuer: string
  issuedDate: string
  credentialId?: string | null
  credentialUrl?: string | null
  category: string
  order: number
}

export interface EducationItem {
  id: string
  institution: string
  degree: string
  location?: string | null
  startDate: string
  endDate?: string | null
  details?: string | null
  order: number
}

// ── Accurate 2025 Resume Defaults (Fallbacks when API is offline/unseeded) ────

export const DEFAULT_SETTINGS = {
  // Identity & Hero
  hero_name: 'Sagar Kandel',
  hero_role: 'Network & Systems Engineer',
  hero_employer: 'Blockhead VFX Pty Ltd',
  hero_location: 'Sydney, NSW, Australia',
  hero_timezone: 'AEST / AEDT (UTC+10/11)',
  hero_status_code: 'SYS.OPS // SYDNEY, AU',
  hero_headline: 'Designing resilient networks and high-throughput systems.',
  hero_bio:
    'Network and Systems Engineer with 4.5+ years of experience across MSP and Media & Entertainment environments. Specialising in enterprise L2/L3 routing and switching, virtualization, cloud infrastructure, identity & security, and high-performance VFX production pipelines.',
  hero_available: 'true',
  hero_available_text: 'Open to Senior Infrastructure & Network Roles',
  hero_primary_cta: 'Get in touch',
  hero_secondary_cta: 'View Résumé',

  // Key Metrics Strip
  hero_stat1_value: '4.5+',
  hero_stat1_label: 'Years in Network & Systems',
  hero_stat2_value: 'L2 / L3',
  hero_stat2_label: 'BGP · OSPF · EIGRP · VLANs',
  hero_stat3_value: '3 Clouds',
  hero_stat3_label: 'AWS · Azure · GCP',
  hero_stat4_value: '4 Certs',
  hero_stat4_label: 'AWS SAA · Fortinet NSE 1-3 · ACS',

  // Interactive Architecture Layers (Title | Protocol/Stack | Summary)
  arch_layers: [
    'Edge & Routing | BGP, OSPF, EIGRP, RIPv1/2, IPSec & L2TP VPNs | Multi-vendor L2/L3 switching & resilient routing across Cisco, Brocade (Broadcom), Dell, MikroTik, and FS hardware.',
    'Security & Identity | 802.1X, NPS, SSO, Microsoft Entra, ACLs & SIEM | Fine-grained department access control, real-time SIEM threat detection, incident response, and compliance reporting.',
    'Compute & Storage | Hyper-V, VMware ESXi, SCVMM, Proxmox, KVM, RAID | High-throughput enterprise storage and virtualized clusters tuned for creative teams and render workloads.',
    'VFX & Hybrid Fleet | Maya, Nuke, Houdini, Flame, Thinkbox Deadline | Cross-platform Windows, macOS & Linux engineering, floating license servers, and proactive capacity monitoring.',
  ].join('\n'),

  // Marquee / Tech Ticker
  marquee_items:
    'BGP · OSPF · EIGRP · Cisco · Brocade · MikroTik · Fortinet NSE · Hyper-V · VMware ESXi · Proxmox · AWS SAA · Microsoft Entra · 802.1X · SIEM · AWS Thinkbox Deadline · Python · PowerShell · Bash',

  // About / Profile
  about_heading: 'Engineered for uptime, built for demanding production environments.',
  about_story:
    'I am an experienced Network and Systems Engineer based in Sydney, holding a Bachelor of Information Technology (Network and System Computing) from Victoria University and foundational Network Security studies at TAFE NSW.\nAcross fast-paced MSP operations at Tangelo Services and high-throughput Media & Entertainment production at Blockhead VFX, I have led L3 escalations, architected resilient hybrid networks, tuned storage for render farms, and maintained enterprise security and authentication across Windows, macOS, and Linux estates.',
  about_principles: [
    'End-to-End Ownership | Managing escalated incidents, problems, and changes in line with enterprise SLAs and ITIL best practices.',
    'Proactive Performance & Capacity | Monitoring traffic, usage patterns, and storage throughput to catch bottlenecks before production feels them.',
    'Defense in Depth | Enforcing 802.1X network authentication, SSO, ACLs, and SIEM monitoring across production and back-office assets.',
    'Documentation & Mentorship | Maintaining accurate topology diagrams, operational runbooks, and mentoring L1/L2 engineering teams.',
  ].join('\n'),
  about_languages: 'English · Nepali · Hindi',
  about_currently: 'Blockhead VFX Pty Ltd — Sydney',
  about_role: 'Systems Engineer (L3 Infrastructure)',
  about_education: 'B.IT (Network & System Computing) — Victoria University, Sydney',
  about_cert: 'AWS Solutions Architect Associate & Fortinet NSE 1–3',
  about_experience: '4.5+ years (MSP & Media / VFX)',
  about_timezone: 'Sydney, Australia (UTC+10/11)',

  // Core Capabilities (Title | Description)
  specialisms: [
    'Enterprise Networking & Routing | L2/L3 switching, BGP, OSPF, EIGRP, RIPv1/2, VLANs, DNS/DHCP, ACLs, failover, and IPSec/L2TP VPNs on Cisco, Brocade, Dell, MikroTik, and FS.',
    'Virtualization & Storage Systems | Hyper-V, VMware ESXi, SCVMM, Proxmox, Xen, and KVM paired with performance-tuned RAID and Microsoft Storage Spaces.',
    'Security, Identity & SIEM | 802.1X network authentication, NPS, SSO, Microsoft Entra (Azure AD), Group Policy, SIEM threat detection, and compliance reporting.',
    'Cloud & Microsoft Infrastructure | AWS, Microsoft Azure, GCP, Windows Server, Active Directory, Exchange Server, Office 365, SCCM, and SCOM administration.',
    'VFX & Creative Production Ops | Supporting Autodesk Maya, Nuke, Houdini, Flame, Adobe Creative Cloud, AWS Thinkbox Deadline render farms, and floating license servers.',
    'Scripting, Automation & Datacenter | Python, PowerShell, and Bash automation, Apache/Tomcat/Nginx web servers, structured cabling, rack deployments, and topology documentation.',
  ].join('\n'),

  // Contact & Social
  contact_heading: "Let's build reliable infrastructure.",
  contact_subtitle:
    'Open to Senior Network Engineer, Systems Engineer, and Cloud Infrastructure opportunities across Sydney and Australia — or technical discussions around routing, virtualization, and production systems.',
  social_email: 'bindascandell@gmail.com',
  social_linkedin: 'https://www.linkedin.com/in/sagar-kandel4742',
  social_github: 'https://github.com/SagarKandel',
  social_phone: '',
  resume_url: '',

  // Footer
  footer_tagline: 'Network & Systems Engineering — Sydney, NSW, Australia.',
  footer_copyright: 'Sagar Kandel',

  // Theme & Section Visibility
  theme_accent: 'cyan',
  show_marquee: 'true',
  show_about: 'true',
  show_experience: 'true',
  show_skills: 'true',
  show_projects: 'true',
  show_certifications: 'true',
  show_education: 'true',
  show_contact: 'true',
}

export type Settings = typeof DEFAULT_SETTINGS

export const DEFAULT_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-blockhead',
    company: 'Blockhead VFX Pty Ltd',
    role: 'Systems Engineer',
    location: 'Sydney, NSW',
    startDate: 'Dec 2023',
    endDate: null,
    order: 0,
    description: [
      'Take end-to-end ownership of escalated incidents, service requests, problems, and changes in line with enterprise SLAs and ITIL best practices.',
      'Design, configure, and manage complex L2/L3 switching and routing environments across Cisco, Brocade (Broadcom), Dell, MikroTik, and FS hardware.',
      'Engineer and maintain dynamic routing protocols (BGP, OSPF, EIGRP, RIPv1/2) alongside core LAN/WAN technologies including VLANs, DNS, subnetting, ACLs, and IPSec/L2TP VPNs.',
      'Lead performance tuning and deployment of enterprise storage systems (RAID, Microsoft Storage Spaces) tailored for high-speed VFX workflows and render pipelines.',
      'Architect and administer enterprise authentication and security controls using 802.1X, DHCP, DNS, NPS, SSO, and SIEM tools for real-time threat detection and compliance reporting.',
      'Install and support industry-standard VFX software and render infrastructure including Autodesk Maya, Nuke, Houdini, Flame, Adobe Creative Cloud, AWS Thinkbox Deadline, and floating license servers.',
      'Serve as L3 escalation point across network, system, and application layers while mentoring L1/L2 engineers and maintaining rack deployments, structured cabling, and topology diagrams.',
    ].join('\n'),
    tech: [
      'Cisco',
      'Brocade',
      'MikroTik',
      'FS',
      'BGP / OSPF / EIGRP',
      '802.1X & SSO',
      'SIEM',
      'RAID & Storage Spaces',
      'AWS Thinkbox Deadline',
      'Linux / Windows / macOS',
    ],
  },
  {
    id: 'exp-tangelo',
    company: 'Tangelo Services Pty Ltd.',
    role: 'Information Technology Technician',
    location: 'Sydney, NSW',
    startDate: 'Nov 2020',
    endDate: 'Nov 2023',
    order: 1,
    description: [
      'Managed Windows Server estates including Active Directory, Group Policy, registry management, CMD/PowerShell automation, backup/restore, and server role troubleshooting.',
      'Configured dynamic routing (BGP, OSPF, RIPv1/2) and core LAN/WAN networking across IP stacks, DNS structures, subnetting, VLANs, and IPSec/L2TP VPN tunnels.',
      'Collaborated with senior IT consultants to design and deploy Hybrid Network Architectures and resolve complex ACL, port redirection, failover, and license server issues.',
      'Engineered and benchmarked storage configurations covering RAID levels and Microsoft Storage Spaces.',
      'Deployed enterprise-grade network authentication (802.1X), DHCP, DNS, NPS, and Single Sign-On (SSO) across client environments.',
      'Executed physical infrastructure builds — server rack mounting, structured network cabling, patching, asset labelling, runbook documentation, and network diagramming.',
      'Delivered specialist L2/L3 troubleshooting across Windows, macOS, and Linux endpoints while monitoring traffic, capacity, and system health.',
    ].join('\n'),
    tech: [
      'Windows Server',
      'Active Directory',
      'PowerShell',
      'BGP / OSPF',
      'VLANs & IPSec VPN',
      '802.1X & NPS',
      'RAID / Storage Spaces',
      'ConnectWise',
    ],
  },
]

export const DEFAULT_SKILLS: SkillItem[] = [
  { id: 'sk-1', category: 'Networking & Routing', name: 'BGP / OSPF / EIGRP / RIPv1-2', level: 94, order: 0 },
  { id: 'sk-2', category: 'Networking & Routing', name: 'L2/L3 Switching (Cisco, Brocade, Dell, MikroTik, FS)', level: 95, order: 1 },
  { id: 'sk-3', category: 'Networking & Routing', name: 'TCP/IP, VLANs, Subnetting, DNS & DHCP', level: 96, order: 2 },
  { id: 'sk-4', category: 'Networking & Routing', name: 'VPNs (IPSec, L2TP), ACLs & Failover', level: 90, order: 3 },
  { id: 'sk-5', category: 'Networking & Routing', name: '802.1X, NPS, SSO & SIEM Administration', level: 88, order: 4 },

  { id: 'sk-6', category: 'Virtualization & Storage', name: 'Hyper-V & SCVMM', level: 92, order: 0 },
  { id: 'sk-7', category: 'Virtualization & Storage', name: 'VMware ESXi', level: 88, order: 1 },
  { id: 'sk-8', category: 'Virtualization & Storage', name: 'Proxmox VE, Xen & KVM', level: 88, order: 2 },
  { id: 'sk-9', category: 'Virtualization & Storage', name: 'Enterprise RAID & Microsoft Storage Spaces', level: 90, order: 3 },
  { id: 'sk-10', category: 'Virtualization & Storage', name: 'Structured Cabling, Racking & Topology Design', level: 92, order: 4 },

  { id: 'sk-11', category: 'Cloud & Microsoft Stack', name: 'Amazon Web Services (AWS)', level: 88, order: 0 },
  { id: 'sk-12', category: 'Cloud & Microsoft Stack', name: 'Microsoft Azure & Entra (Azure AD)', level: 86, order: 1 },
  { id: 'sk-13', category: 'Cloud & Microsoft Stack', name: 'Google Cloud Platform (GCP)', level: 78, order: 2 },
  { id: 'sk-14', category: 'Cloud & Microsoft Stack', name: 'AD DS, Group Policy, Exchange & Office 365', level: 92, order: 3 },
  { id: 'sk-15', category: 'Cloud & Microsoft Stack', name: 'SCCM, SCOM & Windows Server', level: 86, order: 4 },

  { id: 'sk-16', category: 'Systems, VFX & Automation', name: 'Windows, Linux & macOS Administration', level: 94, order: 0 },
  { id: 'sk-17', category: 'Systems, VFX & Automation', name: 'PowerShell, Bash & Python Scripting', level: 84, order: 1 },
  { id: 'sk-18', category: 'Systems, VFX & Automation', name: 'VFX Pipeline (Maya, Nuke, Houdini, Flame, Deadline)', level: 90, order: 2 },
  { id: 'sk-19', category: 'Systems, VFX & Automation', name: 'Apache HTTP, Nginx & Tomcat', level: 82, order: 3 },
  { id: 'sk-20', category: 'Systems, VFX & Automation', name: 'GitHub, ITIL / SLA & ConnectWise / Zendesk', level: 88, order: 4 },
]

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    title: 'Multi-Vendor L2/L3 Production Network & Dynamic Routing',
    category: 'Network Architecture',
    description:
      'Designed, configured, and optimised resilient L2/L3 switching and dynamic routing topologies supporting high-throughput creative and enterprise workloads.',
    longDesc:
      'Engineered multi-vendor switching and routing across Cisco, Brocade (Broadcom), Dell, MikroTik, and FS platforms with BGP, OSPF, and EIGRP failover, strict VLAN segmentation, ACL enforcement, and IPSec/L2TP site connectivity.',
    metrics: 'Multi-vendor L2/L3 · BGP/OSPF/EIGRP · Zero-bottleneck SLA',
    tech: ['Cisco', 'Brocade', 'Dell', 'MikroTik', 'FS', 'BGP', 'OSPF', 'EIGRP', 'VLANs'],
    github: null,
    demo: null,
    featured: true,
    published: true,
    order: 0,
  },
  {
    id: 'proj-2',
    title: 'High-Throughput VFX Storage & Render Farm Pipeline',
    category: 'VFX Infrastructure',
    description:
      'Tuned enterprise storage arrays and cross-platform render infrastructure powering artist workstations and automated batch rendering.',
    longDesc:
      'Led performance tuning of RAID and Microsoft Storage Spaces tiers alongside AWS Thinkbox Deadline render queues, floating license servers, and hybrid Windows/macOS/Linux workstation provisioning for Maya, Nuke, Houdini, Flame, and Adobe Creative Cloud.',
    metrics: 'RAID + Storage Spaces · Thinkbox Deadline · Hybrid OS Fleet',
    tech: ['AWS Thinkbox Deadline', 'RAID', 'Microsoft Storage Spaces', 'Maya', 'Nuke', 'Houdini', 'Flame', 'Linux'],
    github: null,
    demo: null,
    featured: true,
    published: true,
    order: 1,
  },
  {
    id: 'proj-3',
    title: 'Zero-Trust Campus Authentication (802.1X, NPS, SSO) & SIEM',
    category: 'Security & Identity',
    description:
      'Architected fine-grained network access control and real-time SIEM visibility across production and corporate departments.',
    longDesc:
      'Implemented 802.1X port-based authentication backed by NPS, Active Directory, Microsoft Entra (Azure AD), DHCP/DNS integration, and SSO, paired with SIEM administration for threat detection, incident response, and compliance reporting.',
    metrics: '802.1X + NPS + SSO · Real-Time SIEM · Dept-Level RBAC',
    tech: ['802.1X', 'NPS', 'SSO', 'Microsoft Entra', 'SIEM', 'Active Directory', 'Fortinet'],
    github: null,
    demo: null,
    featured: true,
    published: true,
    order: 2,
  },
  {
    id: 'proj-4',
    title: 'Hybrid Virtualization & Multi-Cloud Compute Platform',
    category: 'Virtualization & Cloud',
    description:
      'Consolidated server workloads across multi-hypervisor clusters and hybrid cloud platforms with automated PowerShell and Bash tooling.',
    longDesc:
      'Administered Hyper-V, SCVMM, VMware ESXi, Proxmox, and KVM environments integrated with AWS, Azure, and GCP, reducing manual provisioning overhead through repeatable PowerShell, Bash, and Python scripts.',
    metrics: 'Hyper-V · ESXi · Proxmox · AWS / Azure / GCP',
    tech: ['Hyper-V', 'SCVMM', 'VMware ESXi', 'Proxmox', 'AWS', 'Azure', 'PowerShell', 'Python'],
    github: null,
    demo: null,
    featured: false,
    published: true,
    order: 3,
  },
  {
    id: 'proj-5',
    title: 'Full-Stack Portfolio & Headless Infrastructure CMS',
    category: 'Web & Systems',
    description:
      'Self-managed portfolio platform deployed on Cloudflare Pages with a hardened Express + PostgreSQL CMS, analytics engine, and admin console.',
    longDesc:
      'Built a statically exported Next.js frontend paired with a TypeScript/Prisma REST API featuring JWT authentication, rate-limited endpoints, live visitor telemetry, lead tracking, and complete JSON backup/restore.',
    metrics: 'Cloudflare Pages · Express + Prisma · 100% Admin-Editable',
    tech: ['Next.js', 'TypeScript', 'Cloudflare Pages', 'Express', 'PostgreSQL', 'Prisma'],
    github: 'https://github.com/SagarKandel/website',
    demo: 'https://sagarkandel.com',
    featured: false,
    published: true,
    order: 4,
  },
]

export const DEFAULT_CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-1',
    name: 'AWS Certified Solutions Architect – Associate',
    issuer: 'Amazon Web Services (AWS)',
    issuedDate: 'Sep 2020',
    credentialId: '7MMBBVCL2F1Q1JS9',
    credentialUrl: null,
    category: 'Certification',
    order: 0,
  },
  {
    id: 'cert-2',
    name: 'Network Security Associate (NSE 1, 2, 3)',
    issuer: 'Fortinet',
    issuedDate: 'Sep 2022',
    credentialId: 'NSE1: pVZuD9pkmv · NSE2: FOtLHFoFTn · NSE3: gAlrUCspcD',
    credentialUrl: null,
    category: 'Certification',
    order: 1,
  },
  {
    id: 'cert-3',
    name: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services (AWS)',
    issuedDate: 'May 2020',
    credentialId: 'Y0510NMKENE1QSSY',
    credentialUrl: null,
    category: 'Certification',
    order: 2,
  },
  {
    id: 'cert-4',
    name: 'Associate in Information Technology (AIT)',
    issuer: 'Australian Computer Society (ACS)',
    issuedDate: 'Apr 2020',
    credentialId: '4243534',
    credentialUrl: null,
    category: 'Membership',
    order: 3,
  },
  {
    id: 'cert-5',
    name: 'Golden Key International Honor for Academic Excellence',
    issuer: 'Victoria University',
    issuedDate: '2019',
    credentialId: 'Top 15% Academic Achievement',
    credentialUrl: null,
    category: 'Honor',
    order: 4,
  },
]

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: 'edu-1',
    institution: 'Performance Education',
    degree: 'Professional Year Program (IT)',
    location: 'Sydney, NSW',
    startDate: 'Apr 2020',
    endDate: 'Mar 2021',
    details:
      'Focused on Australian business culture and environment, workplace engineering standards, professional communication, and enterprise collaboration.',
    order: 0,
  },
  {
    id: 'edu-2',
    institution: 'Victoria University',
    degree: 'Bachelor of Information Technology (Network and System Computing)',
    location: 'Sydney, NSW',
    startDate: 'Mar 2018',
    endDate: 'Mar 2020',
    details:
      'Major in Network and System Computing. Awarded Golden Key International Honour Society recognition (top 15% academic achievement, 2019).',
    order: 1,
  },
  {
    id: 'edu-3',
    institution: 'TAFE NSW',
    degree: 'Bachelor of Information Technology (Network Security)',
    location: 'Meadowbank, NSW',
    startDate: 'Feb 2017',
    endDate: 'Feb 2018',
    details:
      'Foundational studies in network security, routing & switching fundamentals, and systems administration.',
    order: 2,
  },
]

// ── Unified Site Content Context ──────────────────────────────────────────────

interface SiteContentState {
  settings: Settings
  experience: ExperienceItem[]
  skills: SkillItem[]
  projects: ProjectItem[]
  certifications: CertificationItem[]
  education: EducationItem[]
  apiConnected: boolean
  refresh: () => Promise<void>
}

const SiteContentContext = createContext<SiteContentState>({
  settings: DEFAULT_SETTINGS,
  experience: DEFAULT_EXPERIENCES,
  skills: DEFAULT_SKILLS,
  projects: DEFAULT_PROJECTS,
  certifications: DEFAULT_CERTIFICATIONS,
  education: DEFAULT_EDUCATION,
  apiConnected: false,
  refresh: async () => {},
})

const VALID_ACCENTS = new Set(['cyan', 'teal', 'emerald', 'blue', 'amber'])
const ALLOW_EMPTY_KEYS = new Set(['resume_url', 'social_phone'])

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [experience, setExperience] = useState<ExperienceItem[]>(DEFAULT_EXPERIENCES)
  const [skills, setSkills] = useState<SkillItem[]>(DEFAULT_SKILLS)
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS)
  const [certifications, setCertifications] = useState<CertificationItem[]>(DEFAULT_CERTIFICATIONS)
  const [education, setEducation] = useState<EducationItem[]>(DEFAULT_EDUCATION)
  const [apiConnected, setApiConnected] = useState(false)

  const refresh = useCallback(async () => {
    const base = getApiBase()
    if (!base) return

    try {
      const res = await fetch(`${base}/content/all`, { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      setApiConnected(true)

      if (data.settings && typeof data.settings === 'object') {
        const merged = { ...DEFAULT_SETTINGS } as Record<string, string>
        for (const [k, v] of Object.entries(data.settings as Record<string, string>)) {
          if (typeof v !== 'string') continue
          if (ALLOW_EMPTY_KEYS.has(k) || v.trim() !== '') {
            merged[k] = v
          }
        }
        setSettings(merged as Settings)
      }

      if (Array.isArray(data.experience) && data.experience.length > 0) setExperience(data.experience)
      if (Array.isArray(data.skills) && data.skills.length > 0) setSkills(data.skills)
      if (Array.isArray(data.projects) && data.projects.length > 0) setProjects(data.projects)
      if (Array.isArray(data.certifications) && data.certifications.length > 0) setCertifications(data.certifications)
      if (Array.isArray(data.education) && data.education.length > 0) setEducation(data.education)
    } catch {
      setApiConnected(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    const accent = VALID_ACCENTS.has(settings.theme_accent) ? settings.theme_accent : 'cyan'
    document.documentElement.dataset.accent = accent
  }, [settings.theme_accent])

  return React.createElement(
    SiteContentContext.Provider,
    {
      value: {
        settings,
        experience,
        skills,
        projects,
        certifications,
        education,
        apiConnected,
        refresh,
      },
    },
    children
  )
}

export function useSiteContent() {
  return useContext(SiteContentContext)
}

export function useSettings(): Settings {
  return useContext(SiteContentContext).settings
}

export function trackResume() {
  const base = getApiBase()
  if (!base) return
  fetch(`${base}/track/resume-download`, { method: 'POST' }).catch(() => {})
}
