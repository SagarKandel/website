'use client'

import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import Mountains from '@/components/ui/Mountains'
import { ease, useClock } from '@/components/ui/Reveal'
import { trackResume, useSettings } from '@/lib/content'

function Letters({ text, delay }: { text: string; delay: number }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: '110%' }}
          animate={{ y: '0%' }}
          transition={{ duration: 1.1, delay: delay + i * 0.045, ease }}
        >
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </>
  )
}

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease },
})

export default function HeroSection() {
  const s = useSettings()
  const clock = useClock()

  const parts = s.hero_name.trim().split(/\s+/)
  const last = parts.length > 1 ? parts.pop()! : ''
  const first = parts.join(' ')
  const daytime = clock ? clock.sydneyHour >= 6 && clock.sydneyHour < 19 : true

  return (
    <section className="grain relative flex min-h-[100svh] flex-col overflow-hidden pt-16">
      <div className="wrap relative z-10 flex flex-1 flex-col pt-8 md:pt-12">
        <div className="grid gap-4 md:grid-cols-3 md:items-start">
          <motion.p {...fade(0.2)} className="label">
            <span lang="ne" className="font-sans normal-case tracking-normal text-accent">नमस्ते</span> → Hello, I&apos;m
          </motion.p>

          <motion.div {...fade(0.3)} className="label md:text-center">
            <p className="text-ink">
              <span className="mr-2 inline-block h-1.5 w-1.5 animate-blink rounded-full bg-forest align-middle" />
              Sydney {clock?.sydney ?? '--:--'} <span className="text-muted">/</span> Kathmandu {clock?.kathmandu ?? '--:--'}
            </p>
            <p className="mt-1 text-muted">{daytime ? "Sun's up in Sydney" : 'Stars out over Sydney'}</p>
          </motion.div>

          {s.hero_available === 'true' && (
            <motion.div {...fade(0.4)} className="md:text-right">
              <span className="label inline-flex items-center gap-2 rounded-full border border-forest/30 px-3 py-1.5 text-forest">
                <span className="h-1.5 w-1.5 animate-blink rounded-full bg-forest" />
                {s.hero_available_text}
              </span>
            </motion.div>
          )}
        </div>

        <h1 className="display mt-12 text-[clamp(4.5rem,17vw,17rem)] md:mt-16" aria-label={s.hero_name}>
          <span className="block overflow-hidden pb-[0.06em]" aria-hidden>
            <Letters text={first || s.hero_name} delay={0.35} />
          </span>
          {last && (
            <span className="-mt-[0.08em] block overflow-hidden pb-[0.12em] pl-[10vw] pr-[0.2em] italic" aria-hidden>
              <Letters text={last} delay={0.6} />
              <motion.span
                className="inline-block text-accent"
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1.1, delay: 0.6 + last.length * 0.045, ease }}
              >
                .
              </motion.span>
            </span>
          )}
        </h1>

        <div className="mt-8 grid gap-8 pb-10 md:mt-auto md:grid-cols-12 md:items-end">
          <motion.div {...fade(1)} className="md:col-span-5">
            <p className="label text-ink">{s.hero_role}</p>
            <p className="label mt-1">{s.hero_employer} · {s.hero_location}</p>
          </motion.div>

          <motion.div {...fade(1.1)} className="md:col-span-6 md:col-start-7">
            <p className="text-lg leading-relaxed text-ink-2 md:text-xl">{s.hero_bio}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#contact" className="btn-ink">Say hi <ArrowUpRight size={15} /></a>
              {s.resume_url && (
                <a href={s.resume_url} target="_blank" rel="noopener noreferrer" onClick={trackResume} className="btn-line">
                  Résumé <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="relative">
        <Mountains />
        <a href="#story" className="label absolute bottom-3 left-6 z-10 flex items-center gap-2 text-bg/80 hover:text-bg md:left-12">
          <ArrowDown size={12} /> Scroll, it gets better
        </a>
      </div>
    </section>
  )
}
