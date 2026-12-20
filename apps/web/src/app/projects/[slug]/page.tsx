import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, Shield, Wrench } from 'lucide-react'
import { CASE_STUDIES, getCaseStudyBySlug } from '@/lib/caseStudies'
import { ArchitectureDiagram } from '@/components/ui/ArchitectureDiagram'

export function generateStaticParams() {
  return CASE_STUDIES.map((cs) => ({ slug: cs.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const cs = getCaseStudyBySlug(params.slug)
  if (!cs) {
    return { title: 'Case Study Not Found — Sagar Kandel' }
  }
  const canonicalUrl = `https://sagarkandel.com/projects/${cs.slug}/`
  return {
    title: `${cs.title} — Case Study | Sagar Kandel`,
    description: cs.metaDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title: `${cs.title} — Sagar Kandel`,
      description: cs.metaDescription,
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: `${cs.title} — Engineering Case Study by Sagar Kandel`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${cs.title} — Sagar Kandel`,
      description: cs.metaDescription,
      images: ['/og-image.png'],
    },
  }
}

export default function CaseStudyPage({ params }: { params: { slug: string } }) {
  const cs = getCaseStudyBySlug(params.slug)
  if (!cs) notFound()

  const idx = CASE_STUDIES.findIndex((c) => c.slug === cs.slug)
  const prev = idx > 0 ? CASE_STUDIES[idx - 1] : null
  const next = idx < CASE_STUDIES.length - 1 ? CASE_STUDIES[idx + 1] : null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: cs.title,
        description: cs.metaDescription,
        url: `https://sagarkandel.com/projects/${cs.slug}/`,
        author: {
          '@type': 'Person',
          name: 'Sagar Kandel',
          url: 'https://sagarkandel.com/',
        },
        about: cs.technologies,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://sagarkandel.com/' },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: 'https://sagarkandel.com/#projects' },
          { '@type': 'ListItem', position: 3, name: cs.shortTitle, item: `https://sagarkandel.com/projects/${cs.slug}/` },
        ],
      },
    ],
  }

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0D10]/90 backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link
            href="/#projects"
            className="inline-flex min-h-[36px] items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-[#A6B0BD] transition-colors hover:text-[#F3F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65D6A6]"
          >
            <ArrowLeft size={15} />
            <span>Back to Projects</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/resume/"
              className="inline-flex min-h-[36px] items-center rounded-lg border border-white/[0.12] px-3.5 text-xs font-medium text-[#F3F5F7] transition-colors hover:border-white/25 hover:bg-[#14181E]"
            >
              Résumé
            </Link>
            <Link
              href="/#contact"
              className="inline-flex min-h-[36px] items-center rounded-lg bg-[#65D6A6] px-3.5 text-xs font-semibold text-[#0B0D10] transition-opacity hover:opacity-90"
            >
              Contact
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="wrap py-12 md:py-20">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 font-mono text-xs text-[#A6B0BD]">
          <Link href="/" className="hover:text-[#65D6A6]">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/#projects" className="hover:text-[#65D6A6]">Case Studies</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#F3F5F7]">{cs.shortTitle}</span>
        </nav>

        {/* Title Header */}
        <div className="max-w-4xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#65D6A6]">
            {cs.category}
          </p>
          <h1 className="display mt-3 text-3xl font-semibold tracking-tight text-[#F3F5F7] sm:text-4xl lg:text-5xl">
            {cs.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#A6B0BD] sm:text-lg">
            {cs.overview}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {cs.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/[0.1] bg-[#14181E] px-3 py-1 font-mono text-xs text-[#D5DCE4]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Abstracted Architecture Topology Diagram */}
        <section className="mt-10" aria-labelledby="arch-heading">
          <h2 id="arch-heading" className="sr-only">
            Architecture Overview Diagram
          </h2>
          <ArchitectureDiagram type={cs.diagram} title={cs.title} />
        </section>

        {/* 9-Part Structured Engineering Case Study */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Business Problem */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#14181E] p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-[#F3F5F7]">
                Business Problem
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A6B0BD] sm:text-[15px]">
                {cs.businessProblem}
              </p>
            </section>

            {/* Architecture Overview */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#14181E] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[#65D6A6]">
                <Layers size={16} />
                <span className="font-mono text-xs uppercase tracking-wider">Design</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#F3F5F7]">
                Architecture Overview
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A6B0BD] sm:text-[15px]">
                {cs.architectureOverview}
              </p>
            </section>

            {/* Technical Requirements & Implementation Methodology */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#14181E] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[#65D6A6]">
                <Wrench size={16} />
                <span className="font-mono text-xs uppercase tracking-wider">Execution</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#F3F5F7]">
                Technical Requirements
              </h2>
              <ul className="mt-4 space-y-3">
                {cs.technicalRequirements.map((req) => (
                  <li key={req} className="flex gap-3 text-sm leading-relaxed text-[#A6B0BD]">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#65D6A6]" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>

              <h3 className="mt-8 font-display text-lg font-semibold text-[#F3F5F7]">
                Implementation Methodology
              </h3>
              <ol className="mt-4 space-y-3">
                {cs.methodology.map((step, i) => (
                  <li key={step} className="flex gap-3 text-sm leading-relaxed text-[#A6B0BD]">
                    <span className="font-mono text-xs font-semibold text-[#65D6A6]">
                      0{i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Challenges & Solutions */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#14181E] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[#65D6A6]">
                <Shield size={16} />
                <span className="font-mono text-xs uppercase tracking-wider">Engineering Trade-Offs</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#F3F5F7]">
                Challenges &amp; Solutions
              </h2>
              <div className="mt-5 space-y-4">
                {cs.challengesAndSolutions.map((item) => (
                  <div
                    key={item.challenge}
                    className="rounded-xl border border-white/[0.07] bg-[#0B0D10] p-5"
                  >
                    <p className="font-mono text-xs uppercase tracking-wider text-[#A6B0BD]">
                      Challenge
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-[#F3F5F7]">{item.challenge}</p>
                    <p className="mt-4 font-mono text-xs uppercase tracking-wider text-[#65D6A6]">
                      Solution
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#A6B0BD]">{item.solution}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Sidebar: Individual Responsibilities & Verified Outcomes */}
          <aside className="space-y-6 lg:col-span-4">
            <section className="rounded-2xl border border-white/[0.08] bg-[#14181E] p-6">
              <h2 className="font-display text-lg font-semibold text-[#F3F5F7]">
                My Responsibilities
              </h2>
              <ul className="mt-4 space-y-3">
                {cs.responsibilities.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-[#A6B0BD]">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#65D6A6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#65D6A6]/25 bg-[#12211C]/40 p-6">
              <h2 className="font-display text-lg font-semibold text-[#F3F5F7]">
                Verified Operational Impact
              </h2>
              <ul className="mt-4 space-y-3">
                {cs.outcomes.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-[#D5DCE4]">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#65D6A6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        {/* Previous / Next Case Study Navigation */}
        <nav
          aria-label="Case study pagination"
          className="mt-14 grid gap-4 border-t border-white/[0.08] pt-8 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/projects/${prev.slug}/`}
              className="group rounded-2xl border border-white/[0.08] bg-[#14181E] p-5 transition-colors hover:border-[#65D6A6]/40"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A6B0BD]">
                <ArrowLeft size={13} /> Previous Case Study
              </span>
              <p className="mt-2 font-display text-base font-semibold text-[#F3F5F7] group-hover:text-[#65D6A6]">
                {prev.title}
              </p>
            </Link>
          ) : (
            <div />
          )}

          {next && (
            <Link
              href={`/projects/${next.slug}/`}
              className="group rounded-2xl border border-white/[0.08] bg-[#14181E] p-5 text-right transition-colors hover:border-[#65D6A6]/40"
            >
              <span className="inline-flex items-center justify-end gap-1.5 font-mono text-xs text-[#A6B0BD]">
                Next Case Study <ArrowRight size={13} />
              </span>
              <p className="mt-2 font-display text-base font-semibold text-[#F3F5F7] group-hover:text-[#65D6A6]">
                {next.title}
              </p>
            </Link>
          )}
        </nav>
      </main>
    </div>
  )
}
