'use client'

import { motion } from 'framer-motion'
import { ReactNode, useEffect, useState } from 'react'

export const ease = [0.22, 1, 0.36, 1] as const

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

export function SectionHead({ index, label, title }: { index: string; label: string; title: ReactNode }) {
  return (
    <div className="mb-16 md:mb-24">
      <Reveal>
        <p className="label mb-6">
          <span className="text-accent">{index}</span> — {label}
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="display text-[clamp(3rem,8vw,7.5rem)]">{title}</h2>
      </Reveal>
    </div>
  )
}

function timeIn(zone: string) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: zone }).format(new Date())
}

export function useClock() {
  const [now, setNow] = useState<{ sydney: string; kathmandu: string; sydneyHour: number } | null>(null)
  useEffect(() => {
    const tick = () => {
      const sydney = timeIn('Australia/Sydney')
      setNow({ sydney, kathmandu: timeIn('Asia/Kathmandu'), sydneyHour: parseInt(sydney.slice(0, 2), 10) })
    }
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])
  return now
}
