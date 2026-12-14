'use client'

import { useRef } from 'react'
import { motion, MotionValue, useScroll, useTransform } from 'framer-motion'
import { Reveal } from '@/components/ui/Reveal'
import { useSettings } from '@/lib/content'

type Token = { word: string; em: boolean }

// Words wrapped in *asterisks* render as italic accent, e.g. "I grew up in *Nepal,*"
function tokenize(text: string): Token[] {
  const out: Token[] = []
  let inEm = false
  for (let w of text.split(/\s+/).filter(Boolean)) {
    if (w.startsWith('*')) { inEm = true; w = w.slice(1) }
    const closes = /\*[^*]*$/.test(w)
    if (closes) w = w.replace('*', '')
    out.push({ word: w, em: inEm })
    if (closes) inEm = false
  }
  return out
}

function Word({ token, progress, range }: { token: Token; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1])
  return (
    <>
      <motion.span style={{ opacity }} className={token.em ? 'italic text-accent' : undefined}>
        {token.word}
      </motion.span>{' '}
    </>
  )
}

export default function StorySection() {
  const s = useSettings()
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] })
  const tokens = tokenize(s.story_text)

  const stats = [
    { value: s.hero_stat1_value, label: s.hero_stat1_label },
    { value: s.hero_stat2_value, label: s.hero_stat2_label },
    { value: s.hero_stat3_value, label: s.hero_stat3_label },
    { value: s.hero_stat4_value, label: s.hero_stat4_label },
  ]

  const facts = [
    { label: 'Currently', value: s.about_currently },
    { label: 'Role', value: s.about_role },
    { label: 'Studied', value: s.about_education },
    { label: 'Certified', value: s.about_cert },
    { label: 'Timezone', value: s.about_timezone },
  ]

  return (
    <section id="story" className="py-28 md:py-40">
      <div className="wrap">
        <Reveal>
          <p className="label mb-10"><span className="text-accent">01</span> — Story</p>
        </Reveal>

        <p ref={ref} className="display max-w-6xl text-[clamp(2.25rem,5.2vw,5rem)] leading-[1.05]">
          {tokens.map((t, i) => (
            <Word key={i} token={t} progress={scrollYProgress} range={[i / tokens.length, (i + 1) / tokens.length]} />
          ))}
        </p>

        <div className="mt-24 grid grid-cols-2 border-t border-line/15 md:grid-cols-4">
          {stats.map((st, i) => (
            <Reveal key={i} delay={i * 0.08} className="border-b border-line/15 py-8 pr-6 md:border-b-0">
              <p className="display text-6xl text-accent md:text-7xl">{st.value}</p>
              <p className="label mt-3">{st.label}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {facts.map((f, i) => (
            <Reveal key={f.label} delay={i * 0.06}>
              <p className="label mb-2">{f.label}</p>
              <p className="font-serif text-2xl leading-tight">{f.value}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
