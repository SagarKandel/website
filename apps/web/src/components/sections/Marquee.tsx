'use client'

import { useSettings } from '@/lib/content'

export default function Marquee() {
  const s = useSettings()
  const items = s.marquee_items
    .split(/[·,]/)
    .map((x) => x.trim())
    .filter(Boolean)

  if (items.length === 0) return null

  return (
    <div
      className="group overflow-hidden border-b border-line/10 bg-surface/60 py-3.5"
      aria-label="Core technologies"
    >
      <div className="flex w-max animate-marquee items-center group-hover:[animation-play-state:paused]">
        {[0, 1].map((loop) => (
          <div key={loop} className="flex shrink-0 items-center" aria-hidden={loop === 1}>
            {items.map((item, idx) => (
              <span key={`${loop}-${idx}`} className="flex items-center">
                <span className="px-5 font-mono text-xs tracking-wide text-ink-2">
                  {item}
                </span>
                <span className="text-line/20">/</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
