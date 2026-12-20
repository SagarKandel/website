'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { ArrowUpRight, Award, BadgeCheck, BookOpen, Check, Copy, GraduationCap } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { useSiteContent } from '@/lib/content'

interface StructuredCert {
  id: string
  name: string
  issuer: string
  issuedDate: string
  status: 'past' | 'completed'
  statusLabel: string
  validUntil?: string | null
  credentialId?: string | null
  credentialUrl?: string | null
  logoUrl?: string | null
}

export default function CredentialsSection() {
  const { settings, certifications, education } = useSiteContent()
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const showCerts = settings.show_certifications !== 'false'
  const showEdu = settings.show_education !== 'false'
  if (!showCerts && !showEdu) return null

  const sortedCerts = [...certifications].sort((a, b) => a.order - b.order)
  const sortedEdu = [...education].sort((a, b) => a.order - b.order)

  // Strictly separate Technical Certifications vs Professional Memberships vs Academic Honours
  const technicalCerts: StructuredCert[] = sortedCerts
    .filter((c) => {
      const cat = (c.category || '').toLowerCase()
      const issuer = (c.issuer || '').toLowerCase()
      return (
        cat.includes('cert') &&
        !cat.includes('member') &&
        !cat.includes('honor') &&
        !cat.includes('honour') &&
        !issuer.includes('australian computer society')
      )
    })
    .map((c) => {
      const isAws =
        c.issuer.toLowerCase().includes('aws') || c.name.toLowerCase().includes('aws')
      return {
        id: c.id,
        name: c.name,
        issuer: c.issuer,
        issuedDate: c.issuedDate,
        status: isAws ? 'past' : 'completed',
        statusLabel: isAws ? 'Past · Completed' : 'Completed',
        validUntil: null, // Placeholder slot for renewal / valid-until dates via Admin
        credentialId: c.credentialId,
        credentialUrl: c.credentialUrl, // Placeholder slot for Credly / vendor verification URL
        logoUrl: c.logoUrl,
      }
    })

  const memberships = sortedCerts.filter((c) => {
    const cat = (c.category || '').toLowerCase()
    const issuer = (c.issuer || '').toLowerCase()
    return cat.includes('member') || issuer.includes('australian computer society')
  })

  const honors = sortedCerts.filter((c) => {
    const cat = (c.category || '').toLowerCase()
    return cat.includes('honor') || cat.includes('honour')
  })

  const universityEdu = sortedEdu.filter(
    (e) => !e.institution.toLowerCase().includes('performance education')
  )
  const profDevEdu = sortedEdu.filter((e) =>
    e.institution.toLowerCase().includes('performance education')
  )

  const copyCredential = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopiedId(id)
      toast.success('Credential ID copied')
      setTimeout(() => setCopiedId(null), 1800)
    })
  }

  return (
    <section id="credentials" className="border-b border-line/10 bg-surface py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          index="05"
          label="Credentials & Education"
          title="Certifications, memberships & academic foundation."
          subtitle="Clear separation of vendor certifications, professional society membership, university degrees, academic honours, and professional development."
        />

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Column: Technical Certifications & Professional Membership */}
          {showCerts && (
            <div className="space-y-8 lg:col-span-7">
              {/* 1. Technical Certifications (AWS & Fortinet) */}
              <div>
                <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
                  <BadgeCheck size={15} />
                  <span>Technical Certifications (AWS &amp; Fortinet)</span>
                </div>
                <div className="space-y-3.5">
                  {technicalCerts.map((cert, i) => (
                    <Reveal key={cert.id} delay={i * 0.04}>
                      <article className="infra-panel-hover rounded-2xl p-5">
                        <div className="flex items-start gap-4">
                          <BrandLogo
                            name={cert.issuer}
                            hint={cert.name}
                            logoUrl={cert.logoUrl}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-md border px-2 py-0.5 font-mono text-xs ${
                                    cert.status === 'past'
                                      ? 'border-line/15 bg-bg text-ink-2'
                                      : 'border-accent/30 bg-[#12211C] text-accent'
                                  }`}
                                >
                                  {cert.statusLabel}
                                </span>
                                <span className="font-mono text-xs text-muted">
                                  Issued {cert.issuedDate}
                                  {cert.validUntil ? ` · Valid until ${cert.validUntil}` : ''}
                                </span>
                              </div>

                              {cert.credentialUrl && (
                                <a
                                  href={cert.credentialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-accent/30 px-3 text-xs font-medium text-accent transition-colors hover:bg-accent hover:text-[#0B0D10]"
                                >
                                  Verify <ArrowUpRight size={13} />
                                </a>
                              )}
                            </div>

                            <h3 className="mt-2 font-display text-base font-semibold text-ink">
                              {cert.name}
                            </h3>
                            <p className="mt-0.5 text-sm text-ink-2">{cert.issuer}</p>

                            {cert.credentialId && (
                              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-line/10 bg-bg px-3 py-1.5">
                                <span className="min-w-0 flex-1 break-words font-mono text-xs text-ink-2">
                                  ID: {cert.credentialId}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => copyCredential(cert.id, cert.credentialId!)}
                                  aria-label={`Copy credential ID for ${cert.name}`}
                                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-ink-2 transition-colors hover:text-accent"
                                >
                                  {copiedId === cert.id ? (
                                    <>
                                      <Check size={13} className="text-accent" />
                                      <span className="text-accent">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={13} />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>

              {/* 2. Professional Membership (ACS — separated from technical certifications) */}
              {memberships.length > 0 && (
                <div>
                  <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink-2">
                    <Award size={15} className="text-accent" />
                    <span>Professional Membership &amp; Designations</span>
                  </div>
                  <div className="space-y-3.5">
                    {memberships.map((m) => (
                      <Reveal key={m.id}>
                        <article className="infra-panel-hover rounded-2xl p-5">
                          <div className="flex items-start gap-4">
                            <BrandLogo name={m.issuer} hint={m.name} logoUrl={m.logoUrl} size="md" />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-md border border-line/15 bg-bg px-2 py-0.5 font-mono text-xs text-ink-2">
                                  Professional Membership
                                </span>
                                <span className="font-mono text-xs text-muted">Since {m.issuedDate}</span>
                              </div>
                              <h3 className="mt-2 font-display text-base font-semibold text-ink">
                                {m.name}
                              </h3>
                              <p className="mt-0.5 text-sm text-ink-2">{m.issuer}</p>
                              {m.credentialId && (
                                <p className="mt-2 font-mono text-xs text-muted">
                                  Membership ID: {m.credentialId}
                                </p>
                              )}
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Right Column: University Education, Honours & Professional Development */}
          {showEdu && (
            <div className="space-y-8 lg:col-span-5">
              {/* 3. University & Higher Education */}
              <div>
                <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
                  <GraduationCap size={15} />
                  <span>University &amp; Higher Education</span>
                </div>
                <div className="space-y-3.5">
                  {universityEdu.map((edu, i) => (
                    <Reveal key={edu.id} delay={i * 0.04}>
                      <article className="infra-panel-hover rounded-2xl p-5">
                        <div className="flex items-start gap-3.5">
                          <BrandLogo name={edu.institution} logoUrl={edu.logoUrl} size="md" />
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-xs text-accent">
                              {edu.startDate} — {edu.endDate || 'Present'}
                            </p>
                            <h3 className="mt-1 font-display text-base font-semibold text-ink">
                              {edu.degree}
                            </h3>
                            <p className="mt-0.5 text-sm text-ink-2">
                              {edu.institution}
                              {edu.location ? (
                                <span className="text-muted"> · {edu.location}</span>
                              ) : null}
                            </p>
                            {edu.details && (
                              <p className="mt-2 text-xs leading-relaxed text-ink-2">
                                {edu.details}
                              </p>
                            )}
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>

              {/* 4. Professional Development & Academic Honours */}
              {(profDevEdu.length > 0 || honors.length > 0) && (
                <div>
                  <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink-2">
                    <BookOpen size={15} className="text-accent" />
                    <span>Professional Development &amp; Academic Honours</span>
                  </div>
                  <div className="space-y-3.5">
                    {profDevEdu.map((edu) => (
                      <Reveal key={edu.id}>
                        <article className="infra-panel-hover rounded-2xl p-5">
                          <div className="flex items-start gap-3.5">
                            <BrandLogo name={edu.institution} logoUrl={edu.logoUrl} size="md" />
                            <div className="min-w-0 flex-1">
                              <p className="font-mono text-xs text-accent">
                                {edu.startDate} — {edu.endDate || 'Present'}
                              </p>
                              <h3 className="mt-1 font-display text-base font-semibold text-ink">
                                {edu.degree}
                              </h3>
                              <p className="mt-0.5 text-sm text-ink-2">
                                {edu.institution}
                                {edu.location ? (
                                  <span className="text-muted"> · {edu.location}</span>
                                ) : null}
                              </p>
                              {edu.details && (
                                <p className="mt-2 text-xs leading-relaxed text-ink-2">
                                  {edu.details}
                                </p>
                              )}
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    ))}

                    {honors.map((h) => (
                      <Reveal key={h.id}>
                        <article className="infra-panel-hover rounded-2xl p-5">
                          <div className="flex items-start gap-3.5">
                            <BrandLogo name={h.issuer} hint={h.name} logoUrl={h.logoUrl} size="md" />
                            <div className="min-w-0 flex-1">
                              <p className="font-mono text-xs text-muted">
                                Academic Honour · {h.issuedDate}
                              </p>
                              <h3 className="mt-1 font-display text-base font-semibold text-ink">
                                {h.name}
                              </h3>
                              <p className="mt-0.5 text-sm text-ink-2">{h.issuer}</p>
                              {h.credentialId && (
                                <p className="mt-1.5 text-xs text-muted">{h.credentialId}</p>
                              )}
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
