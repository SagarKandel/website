'use client'

import { ReactNode, useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export const ease = [0.22, 1, 0.36, 1] as const

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.65, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

export function SectionHead({
  index,
  label,
  title,
  subtitle,
}: {
  index: string
  label: string
  title: ReactNode
  subtitle?: string
}) {
  return (
    <div className="mb-14 md:mb-16">
      <Reveal>
        <div className="mb-4 flex items-center gap-3">
          <span className="font-mono text-xs text-accent">{index}</span>
          <span className="h-px w-8 bg-line/20" />
          <span className="mono-label">{label}</span>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="display max-w-3xl text-3xl font-semibold text-ink sm:text-4xl md:text-5xl">
          {title}
        </h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={0.1}>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2">
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  )
}

export function useSydneyClock() {
  const [time, setTime] = useState<string>('')

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Sydney',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    const update = () => setTime(fmt.format(new Date()))
    update()
    const id = setInterval(update, 30_000)
    return () => clearInterval(id)
  }, [])

  return time
}
