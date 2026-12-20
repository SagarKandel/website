'use client'

import { useSettings } from '@/lib/content'

export default function Marquee() {
  const s = useSettings()
  const items = (s.marquee_items || '')
    .split(/[·,]/)
    .map((x) => x.trim())
    .filter(Boolean)

  if (items.length === 0) return null

  return (
    <div
      className="group overflow-hidden border-b border-line/10 bg-surface/80 py-3.5"
      aria-label="Core infrastructure technologies"
    >
      <div className="flex w-max animate-marquee items-center group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-2 motion-reduce:px-6">
        {[0, 1].map((loop) => (
          <div
            key={loop}
            className={`flex shrink-0 items-center ${loop === 1 ? 'motion-reduce:hidden' : 'motion-reduce:flex-wrap motion-reduce:justify-center'}`}
            aria-hidden={loop === 1}
          >
            {items.map((item, idx) => (
              <span key={`${loop}-${idx}`} className="flex items-center">
                <span className="px-4 font-mono text-xs font-medium tracking-tight text-ink-2">
                  {item}
                </span>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line/20" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
