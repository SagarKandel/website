'use client'

import Link from 'next/link'
import { ArrowLeft, Download, ExternalLink, FileText } from 'lucide-react'
import { trackResume, useSiteContent } from '@/lib/content'
import PdfRenderer from '@/components/ui/PdfRenderer'

export default function ResumePage() {
  const { settings, experience, certifications, education } = useSiteContent()
  const pdfUrl = settings.resume_url?.trim() || '/Sagar_Kandel_Resume.pdf'

  return (
    <div className="min-h-screen bg-surface pb-20 text-ink">
      {/* Top Preview Bar */}
      <header className="sticky top-0 z-40 border-b border-line/10 bg-bg/90 backdrop-blur-md">
        <div className="wrap flex h-14 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </Link>
            <span className="h-4 w-px bg-line/15" aria-hidden="true" />
            <div className="flex min-w-0 items-center gap-2">
              <FileText size={14} className="shrink-0 text-accent" />
              <span className="truncate font-display text-sm font-semibold text-ink">
                {settings.hero_name} — Résumé
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackResume}
              className="btn-secondary hidden min-h-[36px] px-3.5 py-1.5 text-xs sm:inline-flex"
            >
              Open Raw PDF <ExternalLink size={12} />
            </a>
            <a
              href={pdfUrl}
              download="Sagar_Kandel_Resume.pdf"
              onClick={trackResume}
              className="btn-primary min-h-[36px] px-4 py-1.5 text-xs"
            >
              <Download size={13} /> Download PDF
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="wrap pt-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Indexable HTML Résumé Summary for Recruiters, Screen Readers & Search Engines */}
          <aside className="space-y-6 lg:col-span-4">
            <section className="infra-panel rounded-2xl p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-accent">
                Curriculum Vitae Summary
              </p>
              <h1 className="display mt-2 text-2xl font-semibold text-ink">
                {settings.hero_name}
              </h1>
              <p className="mt-1 text-sm font-medium text-ink-2">
                {settings.hero_role} · {settings.hero_location}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">
                {settings.hero_bio}
              </p>
              <p className="mt-3 text-xs text-muted">{settings.hero_work_rights}</p>
            </section>

            <section className="infra-panel rounded-2xl p-6">
              <h2 className="font-display text-base font-semibold text-ink">
                Career History
              </h2>
              <ul className="mt-4 space-y-4">
                {experience.map((exp) => (
                  <li key={exp.id} className="border-l-2 border-accent/40 pl-3.5">
                    <p className="font-mono text-xs text-muted">
                      {exp.startDate} — {exp.endDate || 'Present'}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">{exp.role}</p>
                    <p className="text-xs text-ink-2">{exp.company}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="infra-panel rounded-2xl p-6">
              <h2 className="font-display text-base font-semibold text-ink">
                Credentials &amp; Education
              </h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-2">
                {certifications.map((c) => (
                  <li key={c.id}>
                    <span className="font-medium text-ink">{c.name}</span> — {c.issuer} ({c.issuedDate})
                  </li>
                ))}
                {education.map((e) => (
                  <li key={e.id}>
                    <span className="font-medium text-ink">{e.degree}</span> — {e.institution} ({e.startDate}–{e.endDate || 'Present'})
                  </li>
                ))}
              </ul>
            </section>
          </aside>

          {/* Interactive In-Site PDF Renderer */}
          <section className="lg:col-span-8" aria-label="Embedded Résumé PDF viewer">
            <PdfRenderer url={pdfUrl} />
          </section>
        </div>
      </main>
    </div>
  )
}
