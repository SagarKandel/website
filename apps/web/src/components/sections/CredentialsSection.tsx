'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { useSiteContent } from '@/lib/content'

function issuerBadge(issuer: string): string {
  const lower = issuer.toLowerCase()
  if (lower.includes('amazon') || lower.includes('aws')) return 'AWS'
  if (lower.includes('fortinet')) return 'FTNT'
  if (lower.includes('australian computer society') || lower.includes('acs')) return 'ACS'
  if (lower.includes('victoria university')) return 'VU'
  return issuer
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase()
}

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
      toast.success('Credential ID copied')
      setTimeout(() => setCopiedId(null), 1800)
    })
  }

  return (
    <section id="credentials" className="border-b border-black/[0.06] bg-surface py-24 md:py-32">
      <div className="wrap">
        <SectionHead
          index="05"
          label="Credentials & Education"
          title="Verified certifications, honours & academic foundation."
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {showCerts && (
            <div className={`min-w-0 ${showEdu ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Licenses, Certifications & Honours
              </p>
              <div className="space-y-4">
                {sortedCerts.map((cert, i) => (
                  <Reveal key={cert.id} delay={i * 0.04} className="min-w-0">
                    <div className="infra-panel-hover overflow-hidden rounded-3xl p-5 sm:p-6">
                      <div className="flex min-w-0 items-start gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/[0.09] font-mono text-xs font-semibold text-accent">
                          {issuerBadge(cert.issuer)}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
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
                            <div className="mt-3.5 flex min-w-0 items-start justify-between gap-2 rounded-xl bg-surface px-3.5 py-2 sm:items-center">
                              <span className="min-w-0 flex-1 break-words font-mono text-[11px] leading-relaxed text-ink-2">
                                ID: {cert.credentialId}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyCredential(cert.id, cert.credentialId!)}
                                aria-label="Copy credential ID"
                                className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-[11px] font-medium text-muted transition-colors hover:text-accent sm:pt-0"
                              >
                                {copiedId === cert.id ? (
                                  <>
                                    <Check size={12} className="text-ok" />
                                    <span className="text-ok">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {showEdu && (
            <div className={`min-w-0 ${showCerts ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Education & Training
              </p>
              <div className="relative pl-5">
                <span
                  aria-hidden
                  className="absolute bottom-5 left-[5px] top-5 w-px bg-black/10"
                />
                <div className="space-y-4">
                  {sortedEdu.map((edu, i) => (
                    <Reveal key={edu.id} delay={i * 0.05} className="relative min-w-0">
                      <span
                        aria-hidden
                        className="absolute -left-[19px] top-6 h-2.5 w-2.5 rounded-full border-2 border-accent bg-white"
                      />
                      <div className="infra-panel-hover rounded-3xl p-5 sm:p-6">
                        <p className="font-mono text-xs font-medium text-accent">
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
                          <p className="mt-2.5 text-xs leading-relaxed text-ink-2">
                            {edu.details}
                          </p>
                        )}
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
