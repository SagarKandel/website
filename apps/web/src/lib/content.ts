'use client'

import { useEffect, useState } from 'react'

export const API = process.env.NEXT_PUBLIC_API_URL || 'https://api-production-ead1.up.railway.app'

const cache = new Map<string, Promise<unknown>>()

function getJSON(path: string): Promise<unknown> {
  if (!cache.has(path)) {
    cache.set(path, fetch(`${API}${path}`).then((r) => (r.ok ? r.json() : null)).catch(() => null))
  }
  return cache.get(path)!
}

export function useList<T>(path: string, fallback: T[]): T[] {
  const [items, setItems] = useState<T[]>(fallback)
  useEffect(() => {
    getJSON(path).then((data) => {
      if (Array.isArray(data) && data.length > 0) setItems(data as T[])
    })
  }, [path])
  return items
}

export const DEFAULT_SETTINGS = {
  hero_name: 'Sagar Kandel',
  hero_role: 'Network & Systems Engineer',
  hero_location: 'Sydney, Australia',
  hero_employer: 'Blockhead VFX',
  hero_timezone: 'AEST (UTC+10)',
  hero_bio:
    'I build the networks and systems behind award-winning VFX — 100 Gbps fabrics, dark fibre, ISP-level BGP, Proxmox clusters and self-hosted AI. The stuff nobody notices until it stops working.',
  hero_available: 'true',
  hero_available_text: 'Open to new opportunities',
  hero_stat1_value: '5+',
  hero_stat1_label: 'Years at Blockhead VFX',
  hero_stat2_value: '100G',
  hero_stat2_label: 'Network backbone',
  hero_stat3_value: 'BGP',
  hero_stat3_label: 'ISP-level routing',
  hero_stat4_value: 'AWS',
  hero_stat4_label: 'SAA-C03 certified',
  story_text:
    'I grew up in *Nepal,* moved to *Melbourne* to study how networks really work, and now keep a VFX studio in *Sydney* running at 100 gigabits a second. I like dark fibre, clean routing tables, self-hosted everything — and *systems that never sleep.*',
  marquee_items: '100 Gbps fabrics, BGP, Dark fibre, Proxmox, Fortigate, ZFS, Self-hosted AI, AWS, Nepal, Sydney',
  specialisms:
    'Enterprise & ISP Networking | BGP, OSPF, dark fibre, CWDM/DWDM, leased lines and cross-connects.\n' +
    'Security & Firewalls | Fortigate HA clusters, DPI, IPS/IDS, IPsec and SSL VPN.\n' +
    'Hypervisors & Datacenter | Proxmox VE clustering, Hyper-V, Ceph, live migration and HA.\n' +
    'Storage Engineering | TrueNAS SCALE, ZFS pool design, replication, iSCSI/NFS/SMB for render.\n' +
    'Containers & Self-Hosted AI | Docker, Portainer, Ollama and vLLM on bare-metal GPU nodes.\n' +
    'VFX Pipeline & Studio Systems | AYON, NIM Studio, RMM and fleet management across every OS.',
  about_currently: 'Blockhead VFX, Sydney',
  about_role: 'Senior Network & Systems Engineer',
  about_education: 'B.IT — Victoria University, Melbourne',
  about_cert: 'AWS Solutions Architect Associate',
  about_experience: '5+ years enterprise infrastructure',
  about_timezone: 'AEST — UTC+10/11',
  social_github: 'https://github.com/SagarKandel',
  social_linkedin: 'https://linkedin.com/in/sagar-kandel4742',
  social_email: 'sagar@sagarkandel.com',
  resume_url: '',
}

export type Settings = typeof DEFAULT_SETTINGS

export function useSettings(): Settings {
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS)
  useEffect(() => {
    getJSON('/settings').then((data) => {
      if (!data || typeof data !== 'object') return
      const filled = Object.fromEntries(
        Object.entries(data as Record<string, string>).filter(([k, val]) => k === 'resume_url' || (typeof val === 'string' && val.trim() !== ''))
      )
      setS((prev) => ({ ...prev, ...filled }))
    })
  }, [])
  return s
}

export function trackResume() {
  fetch(`${API}/track/resume-download`, { method: 'POST' }).catch(() => {})
}
