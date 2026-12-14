'use client'

import { motion, useScroll, useTransform } from 'framer-motion'

const FLAG_COLORS = ['#2f5fb3', '#f4efe6', '#c8452a', '#2e7d4f', '#e9b63b']

const flags = Array.from({ length: 31 }, (_, i) => {
  const x = 30 + i * 46
  const t = x / 1440
  return { x, y: 40 + 180 * t * (1 - t), color: FLAG_COLORS[i % FLAG_COLORS.length], delay: -(i * 0.37) }
})

export default function Mountains() {
  const { scrollY } = useScroll()
  const back = useTransform(scrollY, [0, 800], [0, 110])
  const mid = useTransform(scrollY, [0, 800], [0, 55])
  const string = useTransform(scrollY, [0, 800], [0, -30])
  const sun = useTransform(scrollY, [0, 800], [0, 160])

  return (
    <svg
      viewBox="0 0 1440 360"
      preserveAspectRatio="xMidYMax slice"
      className="block aspect-[4/1] min-h-[200px] w-full"
      aria-hidden
    >
      <motion.circle cx="1110" cy="225" r="68" className="fill-sun" style={{ y: sun }} />

      <motion.g style={{ y: back }}>
        <polygon
          className="fill-accent"
          points="0,260 120,170 230,232 380,110 520,222 640,150 760,240 900,88 1040,210 1160,140 1300,232 1440,160 1440,360 0,360"
        />
        <polygon className="fill-bg" points="380,110 356,138 370,132 381,144 392,131 404,136" />
        <polygon className="fill-bg" points="900,88 874,118 889,111 900,124 912,110 926,117" />
        <polygon className="fill-bg" points="1160,140 1142,160 1153,156 1161,165 1170,155 1178,159" />
      </motion.g>

      <motion.g style={{ y: mid }}>
        <polygon
          className="fill-forest"
          points="0,302 160,232 300,292 470,200 620,290 780,222 940,302 1100,214 1260,292 1440,232 1440,360 0,360"
        />
      </motion.g>

      <path className="fill-ink" d="M0,322 C240,300 480,342 720,322 C960,302 1200,338 1440,316 L1440,360 L0,360 Z" />

      <motion.g style={{ y: string }}>
        <path d="M0,40 Q720,130 1440,40" fill="none" className="stroke-ink/40" strokeWidth="1.5" />
        {flags.map((f) => (
          <rect
            key={f.x}
            x={f.x - 14}
            y={f.y}
            width="28"
            height="36"
            rx="1.5"
            fill={f.color}
            className="flag animate-sway"
            style={{ animationDelay: `${f.delay}s` }}
          />
        ))}
      </motion.g>
    </svg>
  )
}
