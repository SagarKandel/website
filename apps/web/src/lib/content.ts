'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'

export function getApiBase(): string {
  if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'production') {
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
  logoUrl?: string | null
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
  logoUrl?: string | null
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
  logoUrl?: string | null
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
  logoUrl?: string | null
  order: number
}

export interface MediaAssetItem {
  id: string
  filename: string
  alt: string
  folder: 'logos' | 'photos' | 'documents' | 'general'
  contentType: string
  size: number
  url: string
  createdAt: string
}

// ── Latest 2026 Master Resume Defaults ────────────────────────────────────────

export const DEFAULT_SETTINGS = {
  // Identity & Hero
  hero_name: 'Sagar Kandel',
  hero_role: 'Network & Systems Engineer',
  hero_employer: 'Blockhead VFX Pty Ltd',
  hero_location: 'Sydney, NSW, Australia',
  hero_work_rights: 'Australian Permanent Resident · Full Work Rights · Open to Relocate',
  hero_timezone: 'AEST / AEDT (UTC+10/11)',
  hero_status_code: 'Sydney, Australia',
  hero_headline: 'Building resilient enterprise networks, cloud render fabrics, and systems built to scale.',
  hero_bio:
    'Network and Systems Engineer with over 6 years of hands-on experience designing, securing, and operating L2/L3 networks, multi-region AWS cloud infrastructure (Direct Connect via Equinix SY4, Transit Gateway, FSx), FortiGate security, and high-availability virtualization across MSP and Media & Entertainment production environments.',
  hero_available: 'true',
  hero_available_text: 'Open to Network & Infrastructure Roles',
  hero_primary_cta: 'View Résumé',
  hero_secondary_cta: 'Get in touch',
  profile_photo_url: '/images/sagar-profile-800.webp',
  brand_logo_url: '/images/brand-logo-64.webp',
  resume_url: '/Sagar_Kandel_Resume.pdf',
  hero_hover_bio:
    'Born in Bharatpur, Chitwan (Nepal) and now based in Sydney (Australia) — 6+ years engineering enterprise networks, AWS cloud fabrics, and self-hosted open-source labs. Powered by coffee, mountains, and Airbus widebodies.',
  hero_hover_tags: 'Bharatpur, Nepal → Sydney, AU · Self-Hosted Lab · Open Source · Airbus A350/A380 · Coffee Fuel',

  // Key Metrics Strip
  hero_stat1_value: '6+',
  hero_stat1_label: 'Years in Network & Systems',
  hero_stat2_value: 'AWS + L2/L3',
  hero_stat2_label: 'Direct Connect · TGW · BGP · OSPF',
  hero_stat3_value: 'SYD ↔ AKL',
  hero_stat3_label: 'Multi-Site L2 & Cloud Render Fabric',
  hero_stat4_value: '4 Certs',
  hero_stat4_label: 'AWS SAA · Fortinet NSE 1–3 · ACS',

  // Interactive Architecture Layers (Title | Protocol/Stack | Summary)
  arch_layers: [
    'AWS Cloud & WAN | AWS Multi-Region VPC, Transit Gateway, Direct Connect (Equinix SY4), FSx, Sydney–Auckland L2 | Dedicated private cloud connectivity and multi-region VPC architecture powering distributed cloud render farms and remote artists worldwide.',
    'Core Networking | Cisco, Brocade, Dell, MikroTik, FS, BGP, OSPF, EIGRP, VLANs, IPSec / L2TP | Resilient L2/L3 switching, dynamic routing, site-to-site VPNs, ACL segmentation, and inter-office failover built for high-throughput production.',
    'Security & Identity | FortiGate, 802.1X, NPS, SSO, Microsoft Entra, Wazuh SIEM | Primary perimeter firewalls, department-level 802.1X network access control, real-time SIEM threat detection, and ITIL incident response.',
    'Virtualization, Storage & Ops | Proxmox HA, Hyper-V, ESXi, TrueNAS ZFS, MinIO S3, LibreNMS, NetBox, Ollama & n8n | Clustered hypervisors and ZFS/S3 storage paired with full-stack observability, network documentation, RMM, and local AI automation.',
  ].join('\n'),

  // Marquee / Tech Ticker
  marquee_items:
    'AWS Direct Connect · Transit Gateway · Amazon FSx · BGP · OSPF · EIGRP · Cisco · Brocade · FortiGate · Proxmox HA · TrueNAS ZFS · MinIO · Wazuh · LibreNMS · NetBox · 802.1X · AYON · Thinkbox Deadline · Ollama · n8n · Python · PowerShell',

  // About / Profile
  about_heading: 'Quiet reliability behind demanding production environments.',
  about_story:
    'Born in Bharatpur, Chitwan, Nepal and now based in Sydney, Australia (Australian Permanent Resident with full work rights), I bring over 6 years of experience spanning fast-paced MSP operations at Tangelo Services and high-throughput VFX production engineering at Blockhead VFX.\nMy day-to-day sits at the intersection of core L2/L3 networking, hybrid AWS cloud architecture (Direct Connect via Equinix SY4, multi-region VPCs, Transit Gateway, and FSx), FortiGate security, clustered Proxmox and ZFS storage, and L3 ITIL escalation leadership — keeping distributed teams and render farms moving without interruption.',
  about_roots:
    'Born in Bharatpur, Chitwan, Nepal — surrounded by nature and the Himalayan foothills — I moved to Australia to study Network & System Computing (TAFE NSW, Victoria University with Golden Key Honours, and Performance Education) and now call Sydney home. Carrying my Nepali roots into Australia taught me calm focus under pressure and gave me a lifelong love for mountains whenever I step away from the rack.',
  about_it_spark:
    'My obsession with IT began with wanting to know what truly happens under the hood: how BGP steers packets across oceans, how cloud regions stitch together over private fiber, and how open-source software empowers engineers to build enterprise-grade stacks from scratch. Outside work, I run my own self-hosted home lab (Proxmox, Linux, ZFS, NetBox, Wazuh, Ollama, n8n) because the best way to master infrastructure is to build and break it yourself.',
  about_principles: [
    'Resilient by Design | Multi-path routing (BGP/OSPF/EIGRP), Direct Connect links, and HA clusters engineered so production never stops.',
    'Defense in Depth | FortiGate perimeter firewalls, 802.1X/NPS port authentication, SSO, Entra ID, and Wazuh SIEM visibility across every asset.',
    'Observable & Documented | Clean NetBox topology documentation, LibreNMS capacity tracking, and runbooks that empower L1/L2 teams.',
    'Open Source & Self-Hosted | Championing open-source tooling, home-lab experimentation, and practical automation with Python, PowerShell, and n8n.',
  ].join('\n'),
  about_languages: 'English · Nepali · Hindi',
  about_currently: 'Blockhead VFX Pty Ltd — Sydney',
  about_role: 'Systems Engineer (L3 Infrastructure)',
  about_education: 'B.IT (Network & System Computing) — Victoria University, Sydney',
  about_cert: 'AWS Solutions Architect Associate & Fortinet NSE 1–3',
  about_experience: '6+ years (MSP & Media / VFX)',
  about_timezone: 'Sydney, Australia (UTC+10/11)',

  // What I Do / Core Capabilities (Title | Description)
  specialisms: [
    'Enterprise & Inter-Office Networking | Designing and operating L2/L3 switching and routing on Cisco, Brocade, Dell, MikroTik, and FS — BGP, OSPF, EIGRP, VLANs, IPSec/L2TP VPNs, and dedicated Sydney–Auckland L2 links.',
    'AWS Cloud & Hybrid Architecture | Multi-region VPC design, AWS Transit Gateway, Direct Connect via Equinix SY4, Security Groups, Amazon FSx, and S3 alongside Microsoft Azure and GCP.',
    'Security, Firewalls & Identity | Deploying FortiGate firewalls, 802.1X/NPS network access control, SSO, Microsoft Entra (Azure AD), Active Directory, Group Policy, and Wazuh SIEM monitoring.',
    'Virtualization & High-Speed Storage | Building HA Proxmox clusters, Hyper-V/SCVMM, and VMware ESXi paired with TrueNAS (ZFS), OpenMediaVault, MinIO S3, AWS FSx, and clustered Storage Spaces.',
    'Observability, RMM & Automation | Operating Wazuh, LibreNMS, NetBox network documentation, Cloudflare DNS, ManageEngine/NinjaOne/Tactical RMM, Python/PowerShell/Bash, and Ollama/n8n workflows.',
    'VFX Pipeline & Studio Systems | Supporting AYON asset pipelines, AWS Thinkbox Deadline render farms, Autodesk Maya, Nuke, Houdini, Flame, Adobe CC, and floating license servers across Windows, macOS, and Linux.',
  ].join('\n'),

  // Beyond the Rack — Aviation, Hobbies, Home Lab & Interactive Travel Map
  beyond_heading: 'Above the clouds, on mountain trails & inside the home lab.',
  beyond_subtitle:
    'Cloud architecture excites me in technology — and being above the clouds at 39,000 ft excites me just as much in life.',
  beyond_cloud_quote:
    'What a match — cloud in tech excites me the most, and so does being above the clouds aboard an Airbus A350 or A380.',
  travel_places: [
    'BHR | Bharatpur, Chitwan | Nepal | 27.6833 | 84.4333 | Born Here | Where my story started — born and raised in Bharatpur, Chitwan, Nepal, where my lifelong love for mountains and nature began.',
    'SYD | Sydney | Australia | -33.8688 | 151.2093 | Based Here | Home & engineering base in Australia — 6+ years building enterprise networks, AWS cloud render fabrics, and self-hosted studio systems.',
    'AKL | Auckland & South Island | New Zealand | -36.8485 | 174.7633 | Visited | Trans-Tasman favourite & sister studio hub — dramatic alpine peaks, crisp mountain air, and scenic widebody approaches.',
    'SIN | Singapore | Singapore | 1.3521 | 103.8198 | Visited | Changi A380 & A350 plane-spotting paradise — remarkable urban engineering, lush architecture, and spotless transit.',
    'HND | Tokyo & Osaka | Japan | 35.6762 | 139.6503 | Visited | Precision culture, specialty pour-over coffee bars, Shinkansen reliability, and unforgettable Mt. Fuji views.',
    'HKG | Hong Kong | Hong Kong | 22.3193 | 114.1694 | Visited | Steep green mountain peaks rising straight behind a dense skyline — and non-stop widebody action over Lantau.',
    'SZX | Shenzhen | China | 22.5431 | 114.0579 | Visited | Global hardware and tech innovation hub — inspiring engineering velocity, electronics culture, and skyline scale.',
  ].join('\n'),

  // Contact & Social
  contact_heading: "Let's talk about your next infrastructure role.",
  contact_subtitle:
    'Open to Network & Infrastructure Engineer, Systems Engineer, and Cloud Infrastructure roles across Sydney and Australia (full work rights, flexible to relocate).',
  social_email: 'bindascandell@gmail.com',
  social_linkedin: 'https://www.linkedin.com/in/sagar-kandel4742',
  social_github: 'https://github.com/SagarKandel',
  social_phone: '',

  // Footer
  footer_tagline: 'Network & Systems Engineer — Sydney, NSW, Australia.',
  footer_copyright: 'Sagar Kandel',

  // Theme & Section Visibility
  theme_accent: 'blue',
  show_marquee: 'true',
  show_about: 'true',
  show_experience: 'true',
  show_skills: 'true',
  show_projects: 'true',
  show_certifications: 'true',
  show_education: 'true',
  show_beyond: 'true',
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
      'Designed and deployed a multi-region AWS cloud render farm built around a core VPC with public/private subnets, Internet Gateways, AWS Transit Gateway, and Security Groups enabling remote artists globally.',
      'Implemented AWS Direct Connect via Equinix SY4 into the core VPC for private dedicated cloud connectivity, paired with Amazon FSx shared storage for cloud render and remote artist workloads.',
      'Manage inter-office connectivity including site-to-site VPNs and a dedicated Layer 2 link between the Sydney and Auckland studios.',
      'Design, configure, and manage L2/L3 switching and routing on Cisco, Brocade (Broadcom), Dell, MikroTik, and FS hardware with BGP, OSPF, EIGRP, RIPv1/2, VLANs, and IPSec/L2TP VPNs.',
      'Deploy and manage FortiGate primary network firewalls alongside enterprise 802.1X, DHCP, DNS, NPS, and Single Sign-On (SSO) access controls with fine-grained departmental permissions.',
      'Deploy and support a high-availability Proxmox virtualization cluster and enterprise storage tiers across TrueNAS (ZFS), OpenMediaVault, MinIO (S3-compatible object storage), RAID, and clustered Microsoft Storage Spaces.',
      'Administer SIEM tools (Wazuh) for real-time threat detection, incident response, and compliance reporting, alongside LibreNMS and NetBox network observability and documentation.',
      'Own escalated incidents, problems, and changes end-to-end under ITIL and enterprise SLAs as the L3 escalation point and L1/L2 mentor, while supporting AYON, AWS Thinkbox Deadline, Maya, Nuke, Houdini, Flame, Adobe CC, and floating license servers.',
    ].join('\n'),
    tech: [
      'AWS Direct Connect (SY4)',
      'Transit Gateway & FSx',
      'FortiGate',
      'Cisco / Brocade / MikroTik',
      'BGP / OSPF / EIGRP',
      'Proxmox HA',
      'TrueNAS ZFS & MinIO',
      '802.1X / NPS / SSO',
      'Wazuh / LibreNMS / NetBox',
      'AYON & Deadline',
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
      'Managed Windows Server OS estates — Active Directory, Group Policy, registry administration, CMD/PowerShell scripting, backup & restore, and server role troubleshooting.',
      'Configured dynamic routing (BGP, OSPF, RIPv1/2) and core LAN/WAN networking across IP stacks, DNS structures, subnetting, VLANs, and IPSec/L2TP VPNs.',
      'Collaborated with senior IT consultants to design and deploy Hybrid Network Architectures and resolve complex ACL, port redirection, failover, and license server issues.',
      'Engineered and performance-tested enterprise storage configurations including RAID levels and Microsoft Storage Spaces.',
      'Deployed enterprise-grade network authentication (802.1X), DHCP, DNS, NPS, and Single Sign-On (SSO) across multi-client MSP environments.',
      'Executed physical datacenter and rack deployments — server rack mounting, structured cabling, patching, asset labelling, operational runbooks, and network diagramming.',
      'Delivered specialist L2/L3 escalation support across Windows, macOS, and Linux while monitoring network traffic, capacity, and uptime.',
    ].join('\n'),
    tech: [
      'Windows Server & AD',
      'PowerShell & Bash',
      'BGP / OSPF / RIPv1-2',
      'VLANs & IPSec VPN',
      '802.1X / NPS / SSO',
      'RAID & Storage Spaces',
      'ConnectWise',
      'Hybrid Networking',
    ],
  },
]

export const DEFAULT_SKILLS: SkillItem[] = [
  { id: 'sk-1', category: 'Networking & Security', name: 'BGP, OSPF, EIGRP & Dynamic Routing', level: 95, order: 0 },
  { id: 'sk-2', category: 'Networking & Security', name: 'L2/L3 Switching (Cisco, Brocade, Dell, MikroTik, FS)', level: 95, order: 1 },
  { id: 'sk-3', category: 'Networking & Security', name: 'FortiGate Firewalls & Site-to-Site / IPSec / L2TP VPNs', level: 92, order: 2 },
  { id: 'sk-4', category: 'Networking & Security', name: '802.1X, NPS, SSO, VLANs, DNS/DHCP & ACLs', level: 94, order: 3 },
  { id: 'sk-5', category: 'Networking & Security', name: 'Wazuh SIEM, LibreNMS & NetBox Documentation', level: 88, order: 4 },

  { id: 'sk-6', category: 'Cloud & Virtualization', name: 'AWS (Multi-Region VPC, Transit Gateway, Direct Connect, FSx, S3)', level: 92, order: 0 },
  { id: 'sk-7', category: 'Cloud & Virtualization', name: 'Proxmox VE (HA Cluster), Hyper-V, SCVMM & VMware ESXi', level: 92, order: 1 },
  { id: 'sk-8', category: 'Cloud & Virtualization', name: 'TrueNAS (ZFS), MinIO (S3), OpenMediaVault & Storage Spaces', level: 90, order: 2 },
  { id: 'sk-9', category: 'Cloud & Virtualization', name: 'Microsoft Azure, Entra (Azure AD) & Google Cloud (GCP)', level: 84, order: 3 },
  { id: 'sk-10', category: 'Cloud & Virtualization', name: 'Cloudflare DNS & Hybrid Inter-Office Links (SYD ↔ AKL)', level: 90, order: 4 },

  { id: 'sk-11', category: 'Microsoft & Operations', name: 'Active Directory, Group Policy, Exchange & Office 365', level: 92, order: 0 },
  { id: 'sk-12', category: 'Microsoft & Operations', name: 'SCCM, SCOM, SCVMM & Windows Server Administration', level: 86, order: 1 },
  { id: 'sk-13', category: 'Microsoft & Operations', name: 'RMM Fleet Management (ManageEngine, NinjaOne, Tactical RMM)', level: 90, order: 2 },
  { id: 'sk-14', category: 'Microsoft & Operations', name: 'Windows, Linux & macOS Hybrid Administration', level: 94, order: 3 },
  { id: 'sk-15', category: 'Microsoft & Operations', name: 'ITIL Incident/Change Management (ConnectWise, Zendesk, Freshdesk)', level: 90, order: 4 },

  { id: 'sk-16', category: 'Automation, AI & VFX', name: 'Python, PowerShell & Bash Scripting', level: 86, order: 0 },
  { id: 'sk-17', category: 'Automation, AI & VFX', name: 'AYON Pipeline & AWS Thinkbox Deadline Render Farms', level: 90, order: 1 },
  { id: 'sk-18', category: 'Automation, AI & VFX', name: 'Local AI & Workflow Ops (Ollama, ComfyUI, Hugging Face, n8n)', level: 86, order: 2 },
  { id: 'sk-19', category: 'Automation, AI & VFX', name: 'VFX Suite Support (Maya, Nuke, Houdini, Flame, Adobe CC)', level: 88, order: 3 },
  { id: 'sk-20', category: 'Automation, AI & VFX', name: 'GitHub Version Control & Structured Rack/Cabling Design', level: 90, order: 4 },
]

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    title: 'Multi-Region AWS Cloud Render Farm & Equinix SY4 Direct Connect',
    category: 'AWS Cloud & WAN',
    description:
      'Designed and deployed a multi-region AWS VPC architecture with Transit Gateway, dedicated Direct Connect via Equinix SY4, and Amazon FSx shared storage powering remote VFX artists worldwide.',
    longDesc:
      'Built around a hub core VPC with public/private subnets, Internet Gateways, strict Security Groups, and AWS Transit Gateway routing across regions. Implemented AWS Direct Connect through Equinix SY4 for low-latency private studio-to-cloud transport and mounted Amazon FSx shared storage directly to cloud render nodes and remote artist workstations.',
    metrics: 'Multi-Region VPC · AWS Direct Connect (SY4) · Transit Gateway · Amazon FSx',
    tech: ['AWS VPC', 'Transit Gateway', 'Direct Connect', 'Equinix SY4', 'Amazon FSx', 'Thinkbox Deadline', 'S3'],
    github: null,
    demo: null,
    featured: true,
    published: true,
    order: 0,
  },
  {
    id: 'proj-2',
    title: 'Sydney–Auckland Inter-Office L2 Link & Multi-Vendor L2/L3 Fabric',
    category: 'Network Architecture',
    description:
      'Engineered resilient L2/L3 switching, dynamic routing, and dedicated Sydney–Auckland inter-office connectivity across Cisco, Brocade, Dell, MikroTik, and FS hardware.',
    longDesc:
      'Combined BGP, OSPF, and EIGRP dynamic routing with FortiGate perimeter firewalls, VLAN segmentation, site-to-site IPSec/L2TP VPNs, and a dedicated Layer 2 studio interconnect between Sydney and Auckland — documented in NetBox and monitored in real time with LibreNMS.',
    metrics: 'SYD ↔ AKL Dedicated L2 · Cisco / Brocade / FortiGate · NetBox + LibreNMS',
    tech: ['BGP', 'OSPF', 'EIGRP', 'Cisco', 'Brocade', 'FortiGate', 'MikroTik', 'FS', 'NetBox', 'LibreNMS'],
    github: null,
    demo: null,
    featured: true,
    published: true,
    order: 1,
  },
  {
    id: 'proj-3',
    title: 'High-Availability Proxmox Cluster & ZFS / S3 Storage Platform',
    category: 'Virtualization & Storage',
    description:
      'Deployed an HA Proxmox virtualization cluster alongside performance-tuned TrueNAS (ZFS), MinIO S3-compatible object storage, and clustered Microsoft Storage Spaces.',
    longDesc:
      'Consolidated studio compute and high-throughput VFX render storage with automated snapshots, live migration, RAID optimization, and AYON asset pipeline backing so creative teams hit consistent IOPS under peak delivery deadlines.',
    metrics: 'Proxmox HA · TrueNAS ZFS · MinIO S3 · Clustered Storage Spaces',
    tech: ['Proxmox HA', 'TrueNAS ZFS', 'MinIO', 'OpenMediaVault', 'Storage Spaces', 'Hyper-V', 'AYON'],
    github: null,
    demo: null,
    featured: true,
    published: true,
    order: 2,
  },
  {
    id: 'proj-4',
    title: 'Enterprise Zero-Trust Access (802.1X, NPS, SSO) & Wazuh SIEM',
    category: 'Security & Identity',
    description:
      'Architected fine-grained departmental access control using FortiGate, 802.1X, NPS, Entra ID/SSO, and Wazuh SIEM for continuous threat detection and compliance.',
    longDesc:
      'Enforced port-level 802.1X authentication tied to Active Directory, Microsoft Entra, DHCP/DNS, and NPS with automated SIEM alerting, log correlation, and ITIL incident escalation workflows across production and back-office networks.',
    metrics: 'FortiGate + 802.1X + NPS + SSO · Real-Time Wazuh SIEM',
    tech: ['FortiGate', '802.1X', 'NPS', 'SSO', 'Microsoft Entra', 'Wazuh SIEM', 'Active Directory'],
    github: null,
    demo: null,
    featured: false,
    published: true,
    order: 3,
  },
  {
    id: 'proj-5',
    title: 'Self-Hosted AI Workflows, RMM Automation & Portfolio Platform',
    category: 'Automation & AI',
    description:
      'Deployed local LLM inference (Ollama, ComfyUI) and n8n workflow automation alongside NinjaOne/ManageEngine RMM and this Cloudflare-hosted portfolio CMS.',
    longDesc:
      'Combined local AI tooling and n8n operational pipelines with automated endpoint management across Windows/macOS/Linux, plus a custom Next.js + encrypted Vercel Blob headless CMS deployed on Cloudflare Pages.',
    metrics: 'Ollama · ComfyUI · n8n · NinjaOne / ManageEngine RMM',
    tech: ['Ollama', 'ComfyUI', 'n8n', 'NinjaOne RMM', 'ManageEngine', 'Python', 'PowerShell', 'Cloudflare'],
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
      'Australian business culture and environment, workplace engineering standards, professional communication, and enterprise collaboration.',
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

const VALID_ACCENTS = new Set(['blue', 'teal', 'emerald', 'slate', 'amber'])
const ALLOW_EMPTY_KEYS = new Set(['resume_url', 'social_phone', 'profile_photo_url', 'brand_logo_url'])
const CMS_CACHE_KEY = 'sk_cms_snapshot_v3'

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : useEffect

const LEGACY_PORTRAIT_URLS = new Set([
  '/sagar-profile.jpg',
  'https://api.sagarkandel.com/content/media/med_6f531197a463dc04',
])

const LEGACY_LOGO_URLS = new Set([
  '/brand-logo.jpg',
  'https://api.sagarkandel.com/content/brand-logo?v=1797731960771',
  'https://api.sagarkandel.com/content/brand-logo',
])

function mergeSettings(raw: unknown): Settings {
  const merged = { ...DEFAULT_SETTINGS } as Record<string, string>
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, string>)) {
      if (typeof v !== 'string') continue
      if (ALLOW_EMPTY_KEYS.has(k) || v.trim() !== '') {
        merged[k] = v
      }
    }
  }
  if (LEGACY_PORTRAIT_URLS.has(merged.profile_photo_url)) {
    merged.profile_photo_url = DEFAULT_SETTINGS.profile_photo_url
  }
  if (LEGACY_LOGO_URLS.has(merged.brand_logo_url)) {
    merged.brand_logo_url = DEFAULT_SETTINGS.brand_logo_url
  }
  return merged as Settings
}

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [experience, setExperience] = useState<ExperienceItem[]>(DEFAULT_EXPERIENCES)
  const [skills, setSkills] = useState<SkillItem[]>(DEFAULT_SKILLS)
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS)
  const [certifications, setCertifications] = useState<CertificationItem[]>(DEFAULT_CERTIFICATIONS)
  const [education, setEducation] = useState<EducationItem[]>(DEFAULT_EDUCATION)
  const [apiConnected, setApiConnected] = useState(false)

  const applyPayload = useCallback((data: any) => {
    if (!data || typeof data !== 'object') return
    if (data.settings && typeof data.settings === 'object') {
      setSettings(mergeSettings(data.settings))
    }
    if (Array.isArray(data.experience) && data.experience.length > 0) setExperience(data.experience)
    if (Array.isArray(data.skills) && data.skills.length > 0) setSkills(data.skills)
    if (Array.isArray(data.projects) && data.projects.length > 0) setProjects(data.projects)
    if (Array.isArray(data.certifications) && data.certifications.length > 0) setCertifications(data.certifications)
    if (Array.isArray(data.education) && data.education.length > 0) setEducation(data.education)
  }, [])

  // Hydrate cached admin snapshot synchronously before paint to eliminate any stale photo/logo flash
  useIsomorphicLayoutEffect(() => {
    try {
      const raw = window.localStorage.getItem(CMS_CACHE_KEY)
      if (raw) {
        const cached = JSON.parse(raw)
        applyPayload(cached)
      }
    } catch {
      // Ignore corrupt cache entries
    }
  }, [applyPayload])

  const refresh = useCallback(async () => {
    const base = getApiBase()
    if (!base) return

    try {
      const res = await fetch(`${base}/content/all`, { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      setApiConnected(true)
      applyPayload(data)
      try {
        window.localStorage.setItem(CMS_CACHE_KEY, JSON.stringify(data))
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      setApiConnected(false)
    }
  }, [applyPayload])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    const accent = VALID_ACCENTS.has(settings.theme_accent) ? settings.theme_accent : 'blue'
    document.documentElement.dataset.accent = accent
  }, [settings.theme_accent])

  useEffect(() => {
    if (!settings.brand_logo_url) return
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"][data-custom-brand="true"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      link.dataset.customBrand = 'true'
      document.head.appendChild(link)
    }
    link.href = settings.brand_logo_url
  }, [settings.brand_logo_url])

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
