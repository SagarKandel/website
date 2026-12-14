'use client'

import { useClock } from './Reveal'
import { useSettings } from '@/lib/content'

export default function Footer() {
  const s = useSettings()
  const clock = useClock()

  return (
    <footer className="bg-ink text-bg">
      <div className="wrap py-16 md:py-20">
        <p className="display text-[clamp(3rem,10vw,9rem)]">
          {s.hero_name}<span className="text-accent">.</span>
        </p>

        <div className="mt-12 grid gap-8 border-t border-bg/15 pt-8 md:grid-cols-3">
          <p className="font-serif text-xl italic text-bg/80">Roots in Nepal. Building in Sydney.</p>

          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-bg/60 md:text-center">
            Sydney {clock?.sydney ?? '--:--'} · Kathmandu {clock?.kathmandu ?? '--:--'}
          </p>

          <div className="flex gap-6 font-mono text-[11px] uppercase tracking-[0.18em] text-bg/60 md:justify-end">
            <a href={s.social_github} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-bg">GitHub</a>
            <a href={s.social_linkedin} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-bg">LinkedIn</a>
            <a href={`mailto:${s.social_email}`} className="link-underline hover:text-bg">Email</a>
          </div>
        </div>

        <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.18em] text-bg/40">
          © {new Date().getFullYear()} {s.hero_name} · <a href="#" className="hover:text-bg">Back to top ↑</a>
        </p>
      </div>
    </footer>
  )
}
