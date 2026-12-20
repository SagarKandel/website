'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, CheckCircle2, FileText, Mail, MapPin } from 'lucide-react'
import { ease, useSydneyClock } from '@/components/ui/Reveal'
import { trackResume, useSettings } from '@/lib/content'

export default function HeroSection() {
  const s = useSettings()
  const sydneyTime = useSydneyClock()
  const sectionRef = useRef<HTMLElement>(null)

  // Subtle Apple-style scroll-linked fluid float on portrait card
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -28])

  const stats = [
    { value: s.hero_stat1_value, label: s.hero_stat1_label, href: '#experience' },
    { value: s.hero_stat2_value, label: s.hero_stat2_label, href: '#what-i-do' },
    { value: s.hero_stat3_value, label: s.hero_stat3_label, href: '#projects' },
    { value: s.hero_stat4_value, label: s.hero_stat4_label, href: '#credentials' },
  ]

  const photoSrc = s.profile_photo_url?.trim() || '/sagar-profile.jpg'

  return (
    <section
      id="top"
      ref={sectionRef}
      className="hero-ambient relative overflow-hidden border-b border-black/[0.06] pt-28 pb-16 md:pt-36 md:pb-24"
    >
      <div className="wrap">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Clean Apple Editorial Typography & Recruiter Summary */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
              className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-ink-2"
            >
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="text-accent" />
                {s.hero_location}
              </span>
              {s.hero_available === 'true' && (
                <>
                  <span className="text-black/20">·</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-ok">
                    <CheckCircle2 size={13} />
                    {s.hero_available_text}
                  </span>
                </>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.05, ease }}
              className="display text-5xl font-bold text-ink sm:text-6xl lg:text-[4.25rem]"
            >
              {s.hero_name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease }}
              className="mt-3 font-display text-xl font-semibold tracking-tight text-accent sm:text-2xl"
            >
              {s.hero_role}
              <span className="font-normal text-muted"> · {s.hero_employer}</span>
            </motion.p>

            {s.hero_headline && (
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.15, ease }}
                className="mt-5 max-w-2xl font-display text-2xl font-medium leading-snug tracking-tight text-ink sm:text-[1.65rem]"
              >
                {s.hero_headline}
              </motion.p>
            )}

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease }}
              className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-[17px]"
            >
              {s.hero_bio}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.25, ease }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/resume"
                onClick={trackResume}
                className="btn-primary px-6 py-3"
              >
                <FileText size={15} />
                {s.hero_primary_cta}
              </Link>

              <a href="#contact" className="btn-secondary px-6 py-3">
                <Mail size={15} />
                {s.hero_secondary_cta}
              </a>

              {s.social_linkedin && (
                <a
                  href={s.social_linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost px-3.5 py-2.5 text-sm"
                >
                  LinkedIn <ArrowUpRight size={14} />
                </a>
              )}

              {s.social_github && (
                <a
                  href={s.social_github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost px-3.5 py-2.5 text-sm"
                >
                  GitHub <ArrowUpRight size={14} />
                </a>
              )}
            </motion.div>
          </div>

          {/* Right: Fluid Apple-style Professional LinkedIn Portrait Card */}
          <motion.div
            style={{ y: portraitY }}
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease }}
            className="mx-auto w-full max-w-[380px] lg:col-span-5 lg:ml-auto lg:mr-0"
          >
            <div className="infra-panel overflow-hidden rounded-[28px] p-3">
              <div className="relative aspect-[4/4.3] overflow-hidden rounded-[20px] bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoSrc}
                  alt={`${s.hero_name} — ${s.hero_role}`}
                  className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>

              <div className="px-3 pt-4 pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-semibold text-ink">
                      {s.hero_employer}
                    </p>
                    <p className="text-xs text-muted">{s.hero_location}</p>
                  </div>
                  <span className="rounded-full bg-surface px-3 py-1 font-mono text-[11px] font-medium text-ink-2">
                    SYD {sydneyTime || '--:--'}
                  </span>
                </div>

                {s.hero_work_rights && (
                  <p className="mt-3 border-t border-black/[0.06] pt-3 text-[11px] leading-relaxed text-ink-2">
                    {s.hero_work_rights}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Clean Floating 4-Metric Apple Glass Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease }}
          className="mt-14 grid grid-cols-2 gap-3.5 md:mt-20 md:grid-cols-4"
        >
          {stats.map((st, idx) => (
            <a
              key={idx}
              href={st.href}
              className="infra-panel-hover group rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">
                  {st.value}
                </p>
                <ArrowUpRight
                  size={15}
                  className="mt-1 text-muted opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100"
                />
              </div>
              <p className="mt-1.5 text-xs font-medium text-muted transition-colors group-hover:text-ink-2">
                {st.label}
              </p>
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
