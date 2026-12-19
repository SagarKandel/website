'use client'

import Link from 'next/link'
import { ArrowLeft, Printer } from 'lucide-react'
import { trackResume, useSiteContent } from '@/lib/content'

export default function ResumePage() {
  const { settings, experience, skills, certifications, education } = useSiteContent()

  const sortedExp = [...experience].sort((a, b) => a.order - b.order)
  const sortedCerts = [...certifications].sort((a, b) => a.order - b.order)
  const sortedEdu = [...education].sort((a, b) => a.order - b.order)

  const skillGroups = skills.reduce<Record<string, string[]>>((acc, sk) => {
    ;(acc[sk.category] ||= []).push(sk.name)
    return acc
  }, {})

  const handlePrint = () => {
    trackResume()
    window.print()
  }

  return (
    <div className="min-h-screen bg-bg py-10 text-ink print:bg-white print:py-0 print:text-slate-900">
      {/* Action bar (hidden when printing) */}
      <div className="no-print mx-auto mb-6 flex max-w-4xl items-center justify-between px-6">
        <Link href="/" className="btn-ghost px-0 text-sm">
          <ArrowLeft size={15} /> Back to portfolio
        </Link>
        <button type="button" onClick={handlePrint} className="btn-primary text-xs">
          <Printer size={14} /> Print / Save as PDF
        </button>
      </div>

      {/* ATS-clean Resume Sheet */}
      <article className="mx-auto max-w-4xl rounded-lg border border-line/12 bg-surface px-8 py-10 shadow-2xl sm:px-12 sm:py-12 print:max-w-none print:rounded-none print:border-0 print:bg-white print:px-8 print:py-6 print:shadow-none">
        <header className="border-b border-line/15 pb-6 print:border-slate-300">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink print:text-slate-900">
            {settings.hero_name}
          </h1>
          <p className="mt-1 text-base font-medium text-accent print:text-slate-700">
            {settings.hero_role}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-ink-2 print:text-slate-600">
            <span>{settings.hero_location}</span>
            <span>{settings.social_email}</span>
            {settings.social_phone && <span>{settings.social_phone}</span>}
            {settings.social_linkedin && (
              <span>{settings.social_linkedin.replace(/^https?:\/\/(www\.)?/, '')}</span>
            )}
            {settings.social_github && (
              <span>{settings.social_github.replace(/^https?:\/\/(www\.)?/, '')}</span>
            )}
          </div>
        </header>

        {/* Professional Profile */}
        <section className="mt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent print:text-slate-800">
            Professional Profile
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-2 print:text-slate-700">
            {settings.hero_bio}
          </p>
        </section>

        {/* Key Skills */}
        <section className="mt-7">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent print:text-slate-800">
            Key Technical Skills
          </h2>
          <div className="mt-3 space-y-2 text-sm">
            {Object.entries(skillGroups).map(([cat, list]) => (
              <div key={cat} className="grid gap-1 sm:grid-cols-12">
                <span className="font-medium text-ink sm:col-span-4 print:text-slate-900">
                  {cat}
                </span>
                <span className="text-ink-2 sm:col-span-8 print:text-slate-700">
                  {list.join(', ')}
                </span>
              </div>
            ))}
            {settings.about_languages && (
              <div className="grid gap-1 sm:grid-cols-12">
                <span className="font-medium text-ink sm:col-span-4 print:text-slate-900">
                  Languages
                </span>
                <span className="text-ink-2 sm:col-span-8 print:text-slate-700">
                  {settings.about_languages}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Experience */}
        <section className="mt-7">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent print:text-slate-800">
            Professional Experience
          </h2>
          <div className="mt-3 space-y-6">
            {sortedExp.map((exp) => {
              const bullets = exp.description
                .split('\n')
                .map((b) => b.replace(/^[•\-*]\s*/, '').trim())
                .filter(Boolean)
              return (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-semibold text-ink print:text-slate-900">
                        {exp.role} — {exp.company}
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-muted print:text-slate-600">
                      {exp.startDate} – {exp.endDate || 'Current'}
                    </span>
                  </div>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-2 print:text-slate-700">
                    {bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>

        {/* Education */}
        <section className="mt-7">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent print:text-slate-800">
            Education
          </h2>
          <div className="mt-3 space-y-3">
            {sortedEdu.map((edu) => (
              <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold text-ink print:text-slate-900">{edu.degree}</span>
                  <span className="text-ink-2 print:text-slate-700">
                    {' '}— {edu.institution}
                    {edu.location ? `, ${edu.location}` : ''}
                  </span>
                </div>
                <span className="font-mono text-xs text-muted print:text-slate-600">
                  {edu.startDate} – {edu.endDate || 'Present'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications & Achievements */}
        <section className="mt-7">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent print:text-slate-800">
            Licenses, Certifications & Achievements
          </h2>
          <div className="mt-3 space-y-2 text-sm">
            {sortedCerts.map((cert) => (
              <div key={cert.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-medium text-ink print:text-slate-900">{cert.name}</span>
                  <span className="text-ink-2 print:text-slate-700"> — {cert.issuer}</span>
                  {cert.credentialId && (
                    <span className="ml-2 font-mono text-xs text-muted print:text-slate-600">
                      ({cert.credentialId})
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs text-muted print:text-slate-600">
                  {cert.issuedDate}
                </span>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  )
}
