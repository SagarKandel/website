'use client'

import { ReactNode, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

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
  const reduced = useReducedMotion()

  if (reduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.45, delay, ease }}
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
  index?: string
  label: string
  title: ReactNode
  subtitle?: string
}) {
  return (
    <div className="mb-10 md:mb-14">
      <Reveal>
        <p className="mb-3 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-accent">
          {index && <span className="opacity-80">{index}</span>}
          <span>{label}</span>
        </p>
      </Reveal>
      <Reveal delay={0.04}>
        <h2 className="display max-w-3xl text-3xl font-semibold text-ink sm:text-4xl">
          {title}
        </h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={0.08}>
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
      hour12: true,
    })
    const update = () => setTime(fmt.format(new Date()))
    update()
    const id = setInterval(update, 30_000)
    return () => clearInterval(id)
  }, [])

  return time
}
