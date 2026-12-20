'use client'

import Link from 'next/link'
import { ArrowLeft, Download, ExternalLink, FileText } from 'lucide-react'
import { trackResume, useSettings } from '@/lib/content'
import PdfRenderer from '@/components/ui/PdfRenderer'

export default function ResumePage() {
  const settings = useSettings()
  const pdfUrl = settings.resume_url?.trim() || '/Sagar_Kandel_Resume.pdf'

  return (
    <div className="min-h-screen bg-surface pb-20 text-ink">
      {/* Frosted Apple Preview Top Bar */}
      <header className="sticky top-0 z-40 border-b border-black/[0.07] bg-white/85 backdrop-blur-xl">
        <div className="wrap flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </Link>
            <span className="h-4 w-px bg-black/10" />
            <div className="flex min-w-0 items-center gap-2">
              <FileText size={14} className="shrink-0 text-accent" />
              <span className="truncate font-display text-sm font-semibold text-ink">
                {settings.hero_name} — Résumé.pdf
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackResume}
              className="btn-secondary hidden px-3.5 py-1.5 text-xs sm:inline-flex"
            >
              Open Raw PDF <ExternalLink size={12} />
            </a>
            <a
              href={pdfUrl}
              download="Sagar_Kandel_Resume.pdf"
              onClick={trackResume}
              className="btn-primary px-4 py-1.5 text-xs"
            >
              <Download size={13} /> Download PDF
            </a>
          </div>
        </div>
      </header>

      <main className="wrap pt-8">
        <PdfRenderer url={pdfUrl} />
      </main>
    </div>
  )
}
