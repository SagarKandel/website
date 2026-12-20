'use client'

import React from 'react'

type BrandKey =
  | 'blockhead'
  | 'tangelo'
  | 'aws'
  | 'fortinet'
  | 'acs'
  | 'goldenkey'
  | 'vu'
  | 'performance'
  | 'tafe'
  | 'cisco'
  | 'proxmox'
  | 'wazuh'
  | 'cloudflare'
  | 'microsoft'
  | 'fallback'

function matchText(s: string): BrandKey | null {
  if (s.includes('blockhead')) return 'blockhead'
  if (s.includes('tangelo')) return 'tangelo'
  if (s.includes('amazon') || /\baws\b/.test(s)) return 'aws'
  if (s.includes('golden key')) return 'goldenkey'
  if (s.includes('fortinet') || s.includes('fortigate') || /\bnse\b/.test(s)) return 'fortinet'
  if (s.includes('australian computer society') || /\bacs\b/.test(s)) return 'acs'
  if (s.includes('victoria university') || /\bvu\b/.test(s)) return 'vu'
  if (s.includes('performance education')) return 'performance'
  if (s.includes('tafe')) return 'tafe'
  if (s.includes('cisco') || s.includes('routing') || s.includes('l2/l3') || s.includes('network architecture'))
    return 'cisco'
  if (s.includes('proxmox') || s.includes('virtualization') || s.includes('zfs')) return 'proxmox'
  if (s.includes('wazuh') || s.includes('siem') || s.includes('zero-trust') || s.includes('security & identity'))
    return 'wazuh'
  if (s.includes('cloudflare') || s.includes('ollama') || s.includes('automation')) return 'cloudflare'
  if (s.includes('microsoft') || s.includes('azure') || s.includes('entra')) return 'microsoft'
  return null
}

function resolveBrand(name: string, hint?: string): BrandKey {
  const combined = `${name} ${hint || ''}`.toLowerCase()
  if (combined.includes('golden key')) return 'goldenkey'
  return (
    matchText(name.toLowerCase()) ||
    (hint ? matchText(hint.toLowerCase()) : null) ||
    'fallback'
  )
}

function getInitials(name: string): string {
  return name
    .replace(/pty|ltd|inc|llc|\./gi, '')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() || 'SK'
}

export function BrandLogo({
  name,
  hint,
  logoUrl,
  size = 'md',
  className = '',
}: {
  name: string
  hint?: string
  logoUrl?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const boxSize =
    size === 'sm'
      ? 'h-9 w-9 rounded-xl'
      : size === 'lg'
        ? 'h-14 w-14 rounded-2xl'
        : 'h-12 w-12 rounded-2xl'

  if (logoUrl) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/[0.08] bg-white p-1.5 shadow-xs ${boxSize} ${className}`}
        title={name}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt={`${name} logo`} className="h-full w-full object-contain" />
      </span>
    )
  }

  const brand = resolveBrand(name, hint)

  switch (brand) {
    case 'blockhead':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/15 bg-[#111214] shadow-xs ${boxSize} ${className}`}
          title="Blockhead VFX"
          aria-label="Blockhead VFX logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            {/* Architectural isometric cube / VFX monolith */}
            <rect width="48" height="48" fill="#111214" />
            <path d="M24 8L37 15.5V30.5L24 38L11 30.5V15.5L24 8Z" fill="#1E2024" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M24 8V23M24 23L37 15.5M24 23L11 15.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M24 23L37 15.5V30.5L24 38V23Z" fill="#FFFFFF" fillOpacity="0.14" />
            <rect x="17" y="40.5" width="14" height="2.4" rx="1.2" fill="#FF3B30" />
          </svg>
        </span>
      )

    case 'tangelo':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-orange-500/20 bg-gradient-to-br from-[#FF8A1E] to-[#EA580C] shadow-xs ${boxSize} ${className}`}
          title="Tangelo Services"
          aria-label="Tangelo Services logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            {/* Citrus / Tangelo geometric emblem */}
            <path d="M25 8C29 7.5 32.5 9.5 33 12.5C29.5 13 26 11.5 25 8Z" fill="#A7F3D0" />
            <circle cx="24" cy="26" r="13" fill="#FFFFFF" fillOpacity="0.18" stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="24" cy="26" r="3.2" fill="#FFFFFF" />
            <path d="M24 14V22.8M24 29.2V38M12 26H20.8M27.2 26H36M15.5 17.5L21.5 23.5M26.5 28.5L32.5 34.5M32.5 17.5L26.5 23.5M21.5 28.5L15.5 34.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.85" />
          </svg>
        </span>
      )

    case 'aws':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-[#232F3E]/20 bg-[#232F3E] shadow-xs ${boxSize} ${className}`}
          title="Amazon Web Services (AWS)"
          aria-label="Amazon Web Services logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#232F3E" />
            <text
              x="24"
              y="25.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
              fontSize="14.5"
              fontWeight="800"
              letterSpacing="-0.5"
            >
              aws
            </text>
            {/* Iconic AWS smile arrow */}
            <path
              d="M11 31.5C18.5 36.2 29.5 36.2 37 31.2"
              stroke="#FF9900"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M34 29.8L38.4 30.6L36.7 34.8"
              stroke="#FF9900"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )

    case 'fortinet':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/[0.08] bg-white shadow-xs ${boxSize} ${className}`}
          title="Fortinet"
          aria-label="Fortinet logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#FFFFFF" />
            {/* Iconic Fortinet 8-block red ring grid */}
            <rect x="9" y="13" width="8.5" height="6" rx="1.4" fill="#EE3124" />
            <rect x="19.75" y="13" width="8.5" height="6" rx="1.4" fill="#EE3124" />
            <rect x="30.5" y="13" width="8.5" height="6" rx="1.4" fill="#EE3124" />
            <rect x="9" y="21" width="8.5" height="6" rx="1.4" fill="#EE3124" />
            <rect x="30.5" y="21" width="8.5" height="6" rx="1.4" fill="#EE3124" />
            <rect x="9" y="29" width="8.5" height="6" rx="1.4" fill="#EE3124" />
            <rect x="19.75" y="29" width="8.5" height="6" rx="1.4" fill="#EE3124" />
            <rect x="30.5" y="29" width="8.5" height="6" rx="1.4" fill="#EE3124" />
          </svg>
        </span>
      )

    case 'acs':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-[#003B71]/20 bg-[#003B71] shadow-xs ${boxSize} ${className}`}
          title="Australian Computer Society (ACS)"
          aria-label="Australian Computer Society logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#003B71" />
            <path d="M0 37L48 29V48H0V37Z" fill="#00A9E0" fillOpacity="0.22" />
            <path d="M9 12L15 16L9 20" stroke="#00A9E0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <text
              x="26.5"
              y="29"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
              fontSize="13.5"
              fontWeight="800"
              letterSpacing="0.5"
            >
              ACS
            </text>
          </svg>
        </span>
      )

    case 'goldenkey':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-amber-500/25 bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] shadow-xs ${boxSize} ${className}`}
          title="Golden Key International Honour Society"
          aria-label="Golden Key Honour Society logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <circle cx="19" cy="19" r="7.5" stroke="#B45309" strokeWidth="2.6" fill="#FDE68A" />
            <circle cx="19" cy="19" r="2.8" fill="#B45309" />
            <path d="M24.5 24.5L36.5 36.5M32.5 32.5L36 29M35 35L38.5 31.5" stroke="#B45309" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )

    case 'vu':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-[#002B5C]/20 bg-[#002B5C] shadow-xs ${boxSize} ${className}`}
          title="Victoria University"
          aria-label="Victoria University logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#002B5C" />
            <path d="M0 0H48V9L0 17V0Z" fill="#0072CE" fillOpacity="0.45" />
            <text
              x="24"
              y="31"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
              fontSize="17"
              fontWeight="800"
              letterSpacing="-0.6"
            >
              VU
            </text>
          </svg>
        </span>
      )

    case 'performance':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-teal-700/20 bg-gradient-to-br from-[#0F766E] to-[#115E59] shadow-xs ${boxSize} ${className}`}
          title="Performance Education"
          aria-label="Performance Education logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <path d="M12 33L22 23L27 28L36 16" stroke="#5EEAD4" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M30 16H36V22" stroke="#5EEAD4" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <text
              x="17"
              y="21"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
              fontSize="11"
              fontWeight="800"
            >
              PE
            </text>
          </svg>
        </span>
      )

    case 'tafe':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-[#E4002B]/25 bg-[#E4002B] shadow-xs ${boxSize} ${className}`}
          title="TAFE NSW"
          aria-label="TAFE NSW logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#E4002B" />
            <path d="M0 36L48 27V33L0 42V36Z" fill="#FFFFFF" fillOpacity="0.22" />
            <text
              x="24"
              y="25.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
              fontSize="12.5"
              fontWeight="900"
              letterSpacing="0.4"
            >
              TAFE
            </text>
            <text
              x="24"
              y="36.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fillOpacity="0.9"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
              fontSize="7.5"
              fontWeight="700"
              letterSpacing="1.2"
            >
              NSW
            </text>
          </svg>
        </span>
      )

    case 'cisco':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/[0.08] bg-white shadow-xs ${boxSize} ${className}`}
          title="Cisco & Enterprise Networking"
          aria-label="Cisco networking logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#FFFFFF" />
            {/* Iconic Cisco bridge bars */}
            <rect x="9" y="23" width="2.6" height="8" rx="1.3" fill="#049FD9" />
            <rect x="14.5" y="18" width="2.6" height="13" rx="1.3" fill="#049FD9" />
            <rect x="20" y="13" width="2.6" height="18" rx="1.3" fill="#049FD9" />
            <rect x="25.5" y="18" width="2.6" height="13" rx="1.3" fill="#049FD9" />
            <rect x="31" y="13" width="2.6" height="18" rx="1.3" fill="#049FD9" />
            <rect x="36.5" y="23" width="2.6" height="8" rx="1.3" fill="#049FD9" />
            <text
              x="24"
              y="40"
              textAnchor="middle"
              fill="#1D1D1F"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
              fontSize="7.5"
              fontWeight="800"
              letterSpacing="1.1"
            >
              CISCO
            </text>
          </svg>
        </span>
      )

    case 'proxmox':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/15 bg-[#1D1D1F] shadow-xs ${boxSize} ${className}`}
          title="Proxmox VE & Storage"
          aria-label="Proxmox logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#1D1D1F" />
            <path d="M13 14L24 23L35 14" stroke="#E57000" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 34L24 25L35 34" stroke="#E57000" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 24H19M29 24H34" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </span>
      )

    case 'wazuh':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/[0.08] bg-white shadow-xs ${boxSize} ${className}`}
          title="Security & Wazuh SIEM"
          aria-label="Wazuh Security logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#FFFFFF" />
            <path d="M24 9L37 14.5V24C37 31.8 31.4 37.6 24 40C16.6 37.6 11 31.8 11 24V14.5L24 9Z" fill="#00A9E5" fillOpacity="0.14" stroke="#00A9E5" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M17.5 21L20.5 29L24 21.5L27.5 29L30.5 21" stroke="#0077B6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )

    case 'cloudflare':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/[0.08] bg-white shadow-xs ${boxSize} ${className}`}
          title="Cloudflare & Automation"
          aria-label="Cloudflare logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#FFFFFF" />
            <path d="M15.5 32H33.5C36.8 32 39.5 29.5 39.5 26.3C39.5 23.4 37.3 21 34.5 20.7C33.6 16.5 29.9 13.5 25.5 13.5C21.3 13.5 17.8 16.2 16.7 20C16.3 19.9 15.9 19.9 15.5 19.9C12 19.9 9.2 22.6 9.2 26C9.2 29.3 12 32 15.5 32Z" fill="#F38020" />
            <path d="M26 32H34C36.5 32 38.5 30.1 38.5 27.6C38.5 25.2 36.6 23.3 34.2 23.2H26V32Z" fill="#FAAD3F" fillOpacity="0.7" />
          </svg>
        </span>
      )

    case 'microsoft':
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-black/[0.08] bg-white shadow-xs ${boxSize} ${className}`}
          title="Microsoft"
          aria-label="Microsoft logo"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full" fill="none">
            <rect width="48" height="48" fill="#FFFFFF" />
            <rect x="11" y="11" width="12" height="12" rx="1.5" fill="#F25022" />
            <rect x="25" y="11" width="12" height="12" rx="1.5" fill="#7FBA00" />
            <rect x="11" y="25" width="12" height="12" rx="1.5" fill="#00A4EF" />
            <rect x="25" y="25" width="12" height="12" rx="1.5" fill="#FFB900" />
          </svg>
        </span>
      )

    default:
      return (
        <span
          className={`inline-flex shrink-0 items-center justify-center border border-black/[0.08] bg-accent/[0.09] font-mono text-xs font-bold text-accent ${boxSize} ${className}`}
          title={name}
        >
          {getInitials(name)}
        </span>
      )
  }
}
