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
      className="group overflow-hidden border-b border-black/[0.06] bg-surface/75 py-4"
      aria-label="Core technologies"
    >
      <div className="flex w-max animate-marquee items-center group-hover:[animation-play-state:paused]">
        {[0, 1].map((loop) => (
          <div key={loop} className="flex shrink-0 items-center" aria-hidden={loop === 1}>
            {items.map((item, idx) => (
              <span key={`${loop}-${idx}`} className="flex items-center">
                <span className="px-5 text-xs font-medium tracking-tight text-ink-2">
                  {item}
                </span>
                <span className="h-1 w-1 rounded-full bg-black/15" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
