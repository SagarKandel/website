'use client'

import { useSettings } from '@/lib/content'

export default function Marquee() {
  const s = useSettings()
  const items = s.marquee_items.split(',').map((x) => x.trim()).filter(Boolean)
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="px-8 font-serif text-4xl italic md:text-6xl">{item}</span>
          <span className="text-2xl text-sun md:text-3xl">✺</span>
        </span>
      ))}
    </div>
  )

  return (
    <div className="overflow-hidden bg-ink py-7 text-bg md:py-9" aria-label={items.join(', ')}>
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]" aria-hidden>
        {row}
        {row}
      </div>
    </div>
  )
}
