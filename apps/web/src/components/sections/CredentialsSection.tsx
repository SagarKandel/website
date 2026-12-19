'use client'

import { useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSiteContent } from '@/lib/content'

export default function CredentialsSection() {
  const { settings, certifications, education } = useSiteContent()
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const showCerts = settings.show_certifications !== 'false'
  const showEdu = settings.show_education !== 'false'
  if (!showCerts && !showEdu) return null

  const sortedCerts = [...certifications].sort((a, b) => a.order - b.order)
  const sortedEdu = [...education].sort((a, b) => a.order - b.order)

  const copyCredential = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1800)
    })
  }

  return (
    <section id="credentials" className="border-b border-line/10 bg-bg py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="05"
          label="Credentials & Education"
          title="Verified certifications, honours & academic foundation."
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Certifications & Honours */}
          {showCerts && (
            <div className={showEdu ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <p className="mono-label mb-5 text-ink-2">Licenses, Certifications & Honours</p>
              <div className="space-y-3.5">
                {sortedCerts.map((cert, i) => (
                  <Reveal key={cert.id} delay={i * 0.04}>
                    <div className="infra-panel-hover rounded-lg p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded border border-line/12 bg-bg px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                              {cert.category}
                            </span>
                            <span className="font-mono text-xs text-muted">
                              {cert.issuedDate}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-base font-semibold text-ink sm:text-lg">
                            {cert.name}
                          </h3>
                          <p className="mt-0.5 text-sm text-ink-2">{cert.issuer}</p>
                        </div>

                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ghost shrink-0"
                          >
                            Verify <ArrowUpRight size={13} />
                          </a>
                        )}
                      </div>

                      {cert.credentialId && (
                        <div className="mt-3.5 flex items-center justify-between gap-2 rounded border border-line/8 bg-bg/70 px-3 py-1.5">
                          <span className="truncate font-mono text-[11px] text-ink-2">
                            ID: {cert.credentialId}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyCredential(cert.id, cert.credentialId!)}
                            aria-label="Copy credential ID"
                            className="shrink-0 text-muted transition-colors hover:text-accent"
                          >
                            {copiedId === cert.id ? <Check size={13} className="text-ok" /> : <Copy size={13} />}
                          </button>
                        </div>
                      )}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {showEdu && (
            <div className={showCerts ? 'lg:col-span-5' : 'lg:col-span-12'}>
              <p className="mono-label mb-5 text-ink-2">Education & Training</p>
              <div className="space-y-4">
                {sortedEdu.map((edu, i) => (
                  <Reveal key={edu.id} delay={i * 0.05}>
                    <div className="infra-panel rounded-lg p-5">
                      <p className="font-mono text-xs text-accent">
                        {edu.startDate} — {edu.endDate || 'Present'}
                      </p>
                      <h3 className="mt-2 font-display text-base font-semibold text-ink">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-ink-2">
                        {edu.institution}
                        {edu.location ? (
                          <span className="font-normal text-muted"> · {edu.location}</span>
                        ) : null}
                      </p>
                      {edu.details && (
                        <p className="mt-3 text-xs leading-relaxed text-ink-2">
                          {edu.details}
                        </p>
                      )}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
