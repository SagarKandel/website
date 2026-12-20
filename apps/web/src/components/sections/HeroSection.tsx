'use client'

import Link from 'next/link'
import { ArrowDown, ArrowUpRight, CheckCircle2, Download, FolderGit2, Mail, MapPin } from 'lucide-react'
import { AustraliaFlag, NepalFlag } from '@/components/ui/CountryFlags'
import { trackResume, useSettings } from '@/lib/content'

export default function HeroSection() {
  const s = useSettings()
  const photoSrc = s.profile_photo_url?.trim() || '/images/sagar-profile-800.webp'
  const resumeHref = s.resume_url?.trim() || '/Sagar_Kandel_Resume.pdf'

  return (
    <section
      id="top"
      className="hero-ambient relative border-b border-line/10 pt-28 pb-16 md:pt-36 md:pb-24"
    >
      <div className="wrap">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Confident, Restraint-First Engineering Hero */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-ink-2">
              <span className="inline-flex items-center gap-2 rounded-md border border-line/12 bg-panel px-2.5 py-1 text-ink">
                <MapPin size={13} className="text-accent" />
                <span>Sydney, Australia</span>
              </span>
              {s.hero_available === 'true' && (
                <span className="inline-flex items-center gap-1.5 text-accent">
                  <CheckCircle2 size={14} />
                  <span>{s.hero_available_text}</span>
                </span>
              )}
            </div>

            <p className="font-mono text-sm font-medium text-accent">
              {s.hero_name} · {s.hero_role}
            </p>

            <h1 className="display mt-3 text-3xl font-semibold leading-[1.18] text-ink sm:text-4xl lg:text-[2.9rem] lg:leading-[1.16]">
              Engineering Reliable Infrastructure. Connecting Systems. Building for Scale.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-[17px]">
              I am a Network &amp; Systems Engineer based in Sydney, Australia, with 6+ years of experience designing, implementing and operating enterprise networking, hybrid cloud infrastructure, virtualisation, security and high-performance production environments.
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn-primary px-5 py-2.5">
                <FolderGit2 size={15} />
                View Projects
              </a>

              <Link
                href="/resume/"
                onClick={trackResume}
                className="btn-secondary px-5 py-2.5"
              >
                <Download size={15} className="text-accent" />
                Download Résumé
              </Link>

              <a href="#contact" className="btn-secondary px-5 py-2.5">
                <Mail size={15} />
                Contact
              </a>
            </div>

            {/* Verified External Profiles & Direct PDF */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line/10 pt-5 text-xs font-medium text-ink-2">
              {s.social_linkedin && (
                <a
                  href={s.social_linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 transition-colors hover:text-accent"
                >
                  LinkedIn <ArrowUpRight size={13} />
                </a>
              )}
              {s.social_github && (
                <a
                  href={s.social_github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 transition-colors hover:text-accent"
                >
                  GitHub <ArrowUpRight size={13} />
                </a>
              )}
              <a
                href={resumeHref}
                download="Sagar_Kandel_Resume.pdf"
                onClick={trackResume}
                className="inline-flex min-h-[36px] items-center gap-1 transition-colors hover:text-accent"
              >
                Direct PDF <ArrowDown size={13} />
              </a>
              <span className="inline-flex items-center gap-1.5 text-muted">
                <NepalFlag className="h-3.5 w-3" />
                <span>→</span>
                <AustraliaFlag className="h-3 w-5 rounded-[2px]" />
                <span>{s.hero_work_rights}</span>
              </span>
            </div>
          </div>

          {/* Right: Clean, Accessible Portrait Card (No hover-only hidden info) */}
          <div className="mx-auto w-full max-w-[380px] lg:col-span-5 lg:ml-auto lg:mr-0">
            <div className="infra-panel overflow-hidden rounded-2xl p-3">
              <div className="relative aspect-[4/4.35] overflow-hidden rounded-xl bg-bg">
                {photoSrc === '/images/sagar-profile-800.webp' ? (
                  <picture className="block h-full w-full">
                    <source
                      type="image/avif"
                      srcSet="/images/sagar-profile-400.avif 400w, /images/sagar-profile-800.avif 800w"
                      sizes="(max-width: 1024px) 360px, 380px"
                    />
                    <source
                      type="image/webp"
                      srcSet="/images/sagar-profile-400.webp 400w, /images/sagar-profile-800.webp 800w"
                      sizes="(max-width: 1024px) 360px, 380px"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/sagar-profile-400.webp"
                      alt="Sagar Kandel, Network and Systems Engineer based in Sydney, Australia"
                      width={400}
                      height={533}
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </picture>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoSrc}
                    alt="Sagar Kandel, Network and Systems Engineer based in Sydney, Australia"
                    width={400}
                    height={533}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2.5 border-t border-line/10 px-2 pt-3 pb-1 text-xs">
                <div>
                  <dt className="font-mono text-xs text-muted">Current Role</dt>
                  <dd className="mt-0.5 font-medium text-ink">Systems Engineer</dd>
                  <dd className="text-ink-2">{s.hero_employer}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-muted">Experience</dt>
                  <dd className="mt-0.5 font-medium text-ink">6+ Years</dd>
                  <dd className="text-ink-2">MSP &amp; Media / VFX</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
