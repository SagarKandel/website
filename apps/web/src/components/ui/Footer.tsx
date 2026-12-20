'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useSettings } from '@/lib/content'
import { PlainEmailLink } from '@/components/ui/PlainEmailLink'

export default function Footer() {
  const s = useSettings()
  const year = new Date().getFullYear()

  return (
    <footer className="bg-bg py-12 text-ink">
      <div className="wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          {s.brand_logo_url ? (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line/15 bg-panel p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.brand_logo_url}
                srcSet={
                  s.brand_logo_url === '/images/brand-logo-64.webp'
                    ? '/images/brand-logo-64.webp 1x, /images/brand-logo-128.webp 2x'
                    : undefined
                }
                alt={`${s.hero_name} monogram`}
                width={28}
                height={28}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain"
              />
            </span>
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-panel font-mono text-xs font-semibold text-accent">
              SK
            </span>
          )}
          <div>
            <p className="font-display text-sm font-semibold text-ink">{s.hero_name}</p>
            <p className="mt-0.5 text-xs text-muted">{s.footer_tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink-2">
          <PlainEmailLink
            email={s.social_email}
            className="inline-flex min-h-[36px] items-center transition-colors hover:text-accent"
          />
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
          <Link
            href="/resume/"
            className="inline-flex min-h-[36px] items-center transition-colors hover:text-accent"
          >
            Résumé PDF
          </Link>
        </div>
      </div>

      <div className="wrap mt-8 flex flex-col gap-2 border-t border-line/10 pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} {s.footer_copyright}. All rights reserved.</p>
        <p>{s.hero_location} · {s.hero_work_rights}</p>
      </div>
    </footer>
  )
}
