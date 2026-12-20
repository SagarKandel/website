'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useSettings } from '@/lib/content'

export default function Footer() {
  const s = useSettings()
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-black/[0.06] bg-surface py-12">
      <div className="wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-sm font-semibold text-ink">{s.hero_name}</p>
          <p className="mt-1 text-xs text-muted">{s.footer_tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-ink-2">
          <a href={`mailto:${s.social_email}`} className="transition-colors hover:text-accent">
            {s.social_email}
          </a>
          {s.social_linkedin && (
            <a
              href={s.social_linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-accent"
            >
              LinkedIn <ArrowUpRight size={12} />
            </a>
          )}
          {s.social_github && (
            <a
              href={s.social_github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-accent"
            >
              GitHub <ArrowUpRight size={12} />
            </a>
          )}
          <Link href="/resume" className="transition-colors hover:text-accent">
            Résumé PDF
          </Link>
          <Link
            href="/admin"
            prefetch={false}
            className="text-muted transition-colors hover:text-ink"
          >
            Admin
          </Link>
        </div>
      </div>

      <div className="wrap mt-8 flex flex-col gap-2 border-t border-black/[0.06] pt-6 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} {s.footer_copyright}. All rights reserved.</p>
        <p>{s.hero_location} · {s.hero_work_rights}</p>
      </div>
    </footer>
  )
}
