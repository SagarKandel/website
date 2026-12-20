'use client'

import { Compass, Server, Terminal } from 'lucide-react'
import { Reveal, SectionHead } from '@/components/ui/Reveal'
import { AustraliaFlag, NepalAustraliaBadge, NepalFlag } from '@/components/ui/CountryFlags'

export default function AboutSection() {
  return (
    <section id="about" className="border-b border-line/10 bg-bg py-20 md:py-28">
      <div className="wrap">
        <div className="mb-4">
          <NepalAustraliaBadge />
        </div>
        <SectionHead
          index="04"
          label="About Me"
          title="From Bharatpur, Nepal to enterprise infrastructure in Sydney."
        />

        <div className="grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="infra-panel flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
              <div className="space-y-4 text-sm leading-relaxed text-ink-2 sm:text-[15px]">
                <p>
                  Originally from <span className="font-medium text-ink">Bharatpur, Chitwan, Nepal</span> and now based in <span className="font-medium text-ink">Sydney, Australia</span>, I have spent over six years building and operating infrastructure across fast-moving Managed Service Provider (MSP) estates and high-throughput Media &amp; Entertainment production studios.
                </p>
                <p>
                  My work sits at the intersection of core networking, AWS hybrid cloud connectivity, virtualisation, security, and practical automation — translating complex multi-vendor environments into documented, observable, and resilient systems that teams can depend on under tight delivery deadlines.
                </p>
                <p>
                  Outside production hours, I am deeply drawn to open-source software and run a self-hosted home lab where I test routing topologies, ZFS storage layouts, SIEM rulesets, NetBox documentation workflows, and local AI automation before bringing battle-tested practices into enterprise environments.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line/10 pt-5 text-xs text-ink-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-line/12 bg-bg px-3 py-1.5 font-mono">
                  <NepalFlag className="h-3.5 w-3" />
                  <span>Bharatpur, Chitwan</span>
                  <span className="text-accent">→</span>
                  <AustraliaFlag className="h-3 w-5 rounded-[2px]" />
                  <span>Sydney, NSW</span>
                </span>
                <span className="rounded-md border border-line/12 bg-bg px-3 py-1.5 font-mono">
                  English · Nepali · Hindi
                </span>
              </div>
            </div>
          </Reveal>

          <div className="space-y-4 lg:col-span-5">
            <Reveal delay={0.05}>
              <div className="infra-panel rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-[#12211C] text-accent">
                    <Compass size={17} />
                  </span>
                  <h3 className="font-display text-base font-semibold text-ink">
                    Engineering Principles
                  </h3>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-2">
                  <li className="flex gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>Design for predictable failover, clean routing boundaries, and zero single points of failure.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>Treat documentation (NetBox) and telemetry (LibreNMS, Wazuh) as first-class deliverables.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>Automate repeatable operational work cleanly with Python, PowerShell, Bash, and n8n.</span>
                  </li>
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.09}>
              <div className="infra-panel rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-[#12211C] text-accent">
                    <Server size={17} />
                  </span>
                  <h3 className="font-display text-base font-semibold text-ink">
                    Self-Hosted Home Lab &amp; Open Source
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">
                  Running Proxmox VE, Linux, TrueNAS ZFS, NetBox, LibreNMS, Wazuh SIEM, MinIO, Ollama, and n8n at home — building, breaking, and automating open-source infrastructure hands-on.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                  <Terminal size={13} />
                  <span>Own the stack · Learn by operating</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
