'use client'

import React from 'react'

/** Authentic double-pennant Flag of Nepal (SVG renders cleanly on every OS, including Windows). */
export function NepalFlag({ className = 'h-4 w-3.5 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 28"
      className={className}
      role="img"
      aria-label="Flag of Nepal"
      fill="none"
    >
      <path
        d="M2 1.5L21 12.5H9.5L22 26.5H2V1.5Z"
        fill="#DC143C"
        stroke="#003893"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Crescent moon (upper pennant) */}
      <path
        d="M5.6 9.8C6.3 11.1 7.7 11.7 9.1 11.3C8.1 10.9 7.5 10 7.5 8.9C7.5 8.5 7.6 8.2 7.7 7.9C6.4 8.1 5.6 8.9 5.6 9.8Z"
        fill="#FFFFFF"
      />
      {/* 12-point sun (lower pennant) */}
      <circle cx="8.2" cy="20.4" r="2.7" fill="#FFFFFF" />
    </svg>
  )
}

/** Authentic Flag of Australia (SVG renders cleanly on every OS, including Windows). */
export function AustraliaFlag({ className = 'h-4 w-6 shrink-0 rounded-[3px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 24"
      className={className}
      role="img"
      aria-label="Flag of Australia"
      fill="none"
    >
      <rect width="36" height="24" rx="2.5" fill="#012169" />
      {/* Union Jack canton */}
      <clipPath id="au-canton">
        <rect width="18" height="12" rx="1" />
      </clipPath>
      <g clipPath="url(#au-canton)">
        <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.6" />
        <path d="M0 0L18 12M18 0L0 12" stroke="#C8102E" strokeWidth="1.2" />
        <path d="M9 0V12M0 6H18" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M9 0V12M0 6H18" stroke="#C8102E" strokeWidth="2.2" />
      </g>
      {/* Commonwealth Star */}
      <circle cx="9" cy="18" r="2.2" fill="#FFFFFF" />
      {/* Southern Cross */}
      <circle cx="27" cy="5.5" r="1.2" fill="#FFFFFF" />
      <circle cx="23.5" cy="10.5" r="1.15" fill="#FFFFFF" />
      <circle cx="30.5" cy="9.8" r="1.15" fill="#FFFFFF" />
      <circle cx="27" cy="18.2" r="1.25" fill="#FFFFFF" />
      <circle cx="29.3" cy="13.8" r="0.8" fill="#FFFFFF" />
    </svg>
  )
}

export function NepalAustraliaBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/90 px-3 py-1 text-xs font-medium text-ink shadow-2xs ${className}`}
    >
      <NepalFlag className="h-3.5 w-3 shrink-0" />
      <span>Bharatpur, Chitwan</span>
      <span className="text-accent font-semibold">→</span>
      <AustraliaFlag className="h-3.5 w-5 shrink-0 rounded-[2px]" />
      <span>Sydney, AU</span>
    </span>
  )
}
