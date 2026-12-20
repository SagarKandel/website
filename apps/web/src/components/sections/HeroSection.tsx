'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, CheckCircle2, FileText, Mail, Sparkles } from 'lucide-react'
import { ease, useSydneyClock } from '@/components/ui/Reveal'
import { AustraliaFlag, NepalFlag } from '@/components/ui/CountryFlags'
import { trackResume, useSettings } from '@/lib/content'

export default function HeroSection() {
  const s = useSettings()
  const sydneyTime = useSydneyClock()
  const sectionRef = useRef<HTMLElement>(null)
  const [portraitActive, setPortraitActive] = useState(false)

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

  const photoSrc = s.profile_photo_url?.trim() || '/images/sagar-profile-800.webp'
  const hoverTags = (s.hero_hover_tags || '')
    .split(/[·,|]/)
    .map((t) => t.trim())
    .filter(Boolean)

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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/85 px-2.5 py-1 text-[11px] font-medium text-ink shadow-2xs">
                <NepalFlag className="h-3.5 w-3" />
                <span>Nepal</span>
                <span className="text-accent">→</span>
                <AustraliaFlag className="h-3.5 w-5 rounded-[2px]" />
                <span>Sydney, AU</span>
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

          {/* Right: Fluid Apple-style Interactive Portrait Card (Zoom + Bio Reveal on Hover/Tap) */}
          <motion.div
            style={{ y: portraitY }}
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease }}
            className="mx-auto w-full max-w-[390px] lg:col-span-5 lg:ml-auto lg:mr-0"
          >
            <motion.div
              onHoverStart={() => setPortraitActive(true)}
              onHoverEnd={() => setPortraitActive(false)}
              onClick={() => setPortraitActive((v) => !v)}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              role="button"
              tabIndex={0}
              aria-expanded={portraitActive}
              aria-label="Inspect portrait and personal bio"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setPortraitActive((v) => !v)
                }
              }}
              className="infra-panel group cursor-pointer overflow-hidden rounded-[28px] p-3 transition-shadow duration-500 hover:shadow-[0_24px_60px_rgba(0,0,0,0.11)]"
            >
              <div className="relative aspect-[4/4.35] overflow-hidden rounded-[20px] bg-surface">
                {/* Responsive LCP Portrait (AVIF + WebP 400w/800w, explicit dimensions, high fetch priority) */}
                {photoSrc === '/images/sagar-profile-800.webp' ? (
                  <picture className="block h-full w-full">
                    <source
                      type="image/avif"
                      srcSet="/images/sagar-profile-400.avif 400w, /images/sagar-profile-800.avif 800w"
                      sizes="(max-width: 1024px) 364px, 390px"
                    />
                    <source
                      type="image/webp"
                      srcSet="/images/sagar-profile-400.webp 400w, /images/sagar-profile-800.webp 800w"
                      sizes="(max-width: 1024px) 364px, 390px"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/sagar-profile-400.webp"
                      alt={`${s.hero_name} — ${s.hero_role} portrait`}
                      width={400}
                      height={533}
                      fetchPriority="high"
                      decoding="async"
                      className={`h-full w-full object-cover object-top transition-transform duration-500 ${
                        portraitActive ? 'scale-[1.06] brightness-90' : 'scale-100'
                      }`}
                    />
                  </picture>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoSrc}
                    alt={`${s.hero_name} — ${s.hero_role} portrait`}
                    width={400}
                    height={533}
                    fetchPriority="high"
                    decoding="async"
                    className={`h-full w-full object-cover object-top transition-transform duration-500 ${
                      portraitActive ? 'scale-[1.06] brightness-90' : 'scale-100'
                    }`}
                  />
                )}

                {/* Subtle top-right prompt pill when idle */}
                <motion.div
                  animate={{ opacity: portraitActive ? 0 : 1, y: portraitActive ? -6 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/80 px-3 py-1 text-[11px] font-medium text-ink shadow-sm backdrop-blur-md"
                >
                  <Sparkles size={11} className="text-accent" />
                  <span>Tap or hover for bio</span>
                </motion.div>

                {/* Frosted-Glass Detailed About-Me Drawer on Hover / Tap */}
                <AnimatePresence>
                  {portraitActive && (
                    <motion.div
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 18 }}
                      transition={{ duration: 0.34, ease }}
                      className="absolute inset-x-2.5 bottom-2.5 rounded-[18px] border border-white/60 bg-white/95 p-4 shadow-[0_14px_38px_rgba(0,0,0,0.22)] backdrop-blur-xl [backdrop-filter:saturate(180%)_blur(20px)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                          Meet {(s.hero_name || 'Sagar').split(' ')[0]}
                        </p>
                        <a
                          href="#profile"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink transition-colors hover:text-accent"
                        >
                          Full story <ArrowDownRight size={12} />
                        </a>
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-ink">
                        {s.hero_hover_bio}
                      </p>

                      {hoverTags.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {hoverTags.slice(0, 5).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-black/[0.08] bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-ink-2"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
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
            </motion.div>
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
