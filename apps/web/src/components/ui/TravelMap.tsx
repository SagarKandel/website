'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Compass, MapPin, Mountain, Plane } from 'lucide-react'
import { ease } from '@/components/ui/Reveal'

export interface TravelPlace {
  code: string
  city: string
  country: string
  lat: number
  lng: number
  tag: string
  note: string
}

export function parseTravelPlaces(raw: string): TravelPlace[] {
  return raw
    .split('\n')
    .map((line) => line.split('|').map((p) => p.trim()))
    .filter((parts) => parts.length >= 5 && Boolean(parts[0]))
    .map(([code, city, country, latStr, lngStr, tag = 'Visited', note = '']) => ({
      code: code.toUpperCase(),
      city,
      country,
      lat: Number(latStr) || 0,
      lng: Number(lngStr) || 0,
      tag,
      note,
    }))
}

// Accurate equirectangular projection tuned for Asia-Pacific (68°E..184°E, -48°S..50°N)
const MIN_LNG = 68
const MAX_LNG = 184
const MIN_LAT = -48
const MAX_LAT = 50
const MAP_W = 920
const MAP_H = 560

function project(lat: number, lng: number): [number, number] {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * MAP_W
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * MAP_H
  return [Number(x.toFixed(1)), Number(y.toFixed(1))]
}

function polyPath(coords: [number, number][]): string {
  return (
    coords
      .map(([lat, lng], i) => {
        const [x, y] = project(lat, lng)
        return `${i === 0 ? 'M' : 'L'}${x},${y}`
      })
      .join(' ') + ' Z'
  )
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.sqrt(h)))
}

function formatFlightDuration(km: number): string {
  if (km < 50) return 'Home Base'
  const hours = km / 845 + 0.45
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60 / 5) * 5
  return m === 60 ? `~${h + 1}h` : `~${h}h ${m > 0 ? `${m}m` : ''}`.trim()
}

// Crisp real-coordinate simplified Asia-Pacific landmasses
const LANDMASSES: { id: string; coords: [number, number][] }[] = [
  {
    id: 'asia-mainland',
    coords: [
      [50, 68], [50, 142], [43, 135], [39, 129], [35, 129], [35, 126], [39, 124],
      [40, 120], [37, 122], [32, 122], [28, 121], [23, 117], [22.2, 114.2], [21.5, 110],
      [20, 106], [16, 108], [10, 109], [9, 105], [13.5, 101], [7, 103.5], [1.4, 103.8],
      [2, 102], [7, 99.5], [16, 97.5], [16.5, 94.5], [22, 91.5], [21.5, 88], [16, 81],
      [8.2, 77.5], [15, 74], [22, 72.5], [23.5, 68], [32, 71], [35, 74], [38, 70], [45, 68],
    ],
  },
  {
    id: 'sri-lanka',
    coords: [[9.6, 80.1], [7.8, 81.8], [6.0, 80.7], [7.2, 79.8]],
  },
  {
    id: 'taiwan',
    coords: [[25.2, 121.6], [23.8, 121.6], [22.0, 120.8], [23.5, 120.1], [25.0, 121.0]],
  },
  {
    id: 'japan-honshu',
    coords: [
      [41.2, 141.2], [38.2, 141.5], [35.5, 140.8], [34.5, 137.0], [33.6, 135.5],
      [34.2, 131.0], [35.6, 133.5], [37.0, 137.0], [40.2, 140.0],
    ],
  },
  {
    id: 'japan-hokkaido',
    coords: [[45.4, 141.8], [43.8, 145.2], [42.0, 143.2], [41.8, 140.2], [43.5, 141.0]],
  },
  {
    id: 'japan-kyushu',
    coords: [[33.8, 130.9], [31.3, 131.3], [31.2, 130.1], [33.2, 129.6]],
  },
  {
    id: 'philippines-luzon',
    coords: [[18.5, 121.0], [16.5, 122.4], [13.2, 124.0], [13.8, 121.0], [16.4, 119.9]],
  },
  {
    id: 'philippines-mindanao',
    coords: [[9.8, 125.6], [6.8, 126.4], [5.8, 125.1], [7.5, 122.1], [8.8, 124.2]],
  },
  {
    id: 'sumatra',
    coords: [[5.5, 95.4], [1.5, 102.5], [-5.8, 105.7], [-5.4, 104.2], [1.0, 97.6]],
  },
  {
    id: 'java',
    coords: [[-6.1, 105.9], [-6.8, 110.5], [-8.2, 114.4], [-8.4, 111.0], [-7.5, 106.5]],
  },
  {
    id: 'borneo',
    coords: [[6.8, 117.1], [4.5, 118.6], [0.8, 118.9], [-3.8, 116.1], [-3.2, 110.2], [1.6, 109.4], [4.8, 114.9]],
  },
  {
    id: 'sulawesi',
    coords: [[1.6, 125.0], [-1.0, 123.5], [-4.8, 122.5], [-5.4, 119.4], [-0.5, 119.8], [0.8, 122.0]],
  },
  {
    id: 'new-guinea',
    coords: [[-1.2, 131.0], [-2.5, 138.0], [-5.5, 145.5], [-10.2, 150.5], [-9.2, 147.0], [-8.4, 141.0], [-4.8, 135.0]],
  },
  {
    id: 'australia',
    coords: [
      [-12.2, 130.8], [-11.5, 136.5], [-15.8, 136.8], [-11.2, 142.4], [-18.5, 146.5],
      [-24.5, 152.5], [-28.5, 153.6], [-33.9, 151.3], [-37.6, 149.9], [-38.4, 145.0],
      [-37.8, 140.5], [-34.5, 138.5], [-32.0, 133.5], [-34.0, 123.0], [-35.0, 115.2],
      [-28.0, 114.0], [-22.0, 114.0], [-19.5, 121.0], [-14.2, 126.5],
    ],
  },
  {
    id: 'tasmania',
    coords: [[-40.8, 144.8], [-40.9, 148.2], [-43.4, 147.2], [-43.0, 145.4]],
  },
  {
    id: 'nz-north',
    coords: [[-34.5, 173.0], [-37.6, 178.5], [-41.3, 175.3], [-39.3, 173.8], [-36.8, 174.4]],
  },
  {
    id: 'nz-south',
    coords: [[-40.8, 172.7], [-41.8, 174.2], [-46.5, 168.4], [-46.0, 166.5], [-43.2, 170.0]],
  },
]

// Smart label nudges so adjacent pins like HKG and SZX stay cleanly readable
const LABEL_OFFSETS: Record<string, { dx: number; dy: number; anchor?: 'start' | 'end' | 'middle' }> = {
  SZX: { dx: -12, dy: -12, anchor: 'end' },
  HKG: { dx: 12, dy: 14, anchor: 'start' },
  KTM: { dx: 0, dy: -14, anchor: 'middle' },
  SIN: { dx: -12, dy: 14, anchor: 'end' },
  HND: { dx: 12, dy: 4, anchor: 'start' },
  SYD: { dx: -12, dy: -12, anchor: 'end' },
  AKL: { dx: 12, dy: -10, anchor: 'start' },
}

function buildArc(from: [number, number], to: [number, number]) {
  const [x1, y1] = from
  const [x2, y2] = to
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const dx = x2 - x1
  const dy = y2 - y1
  const dist = Math.hypot(dx, dy)
  const lift = Math.min(115, Math.max(36, dist * 0.24))
  // Curve slightly north/upward for graceful aviation great-circle arcs
  const cx = mx - (dy / (dist || 1)) * (lift * 0.35)
  const cy = my - lift
  const d = `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`
  // Point & tangent at t = 0.52 for placing a subtle mid-flight jet marker
  const t = 0.54
  const px = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2
  const py = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2
  const tx = 2 * (1 - t) * (cx - x1) + 2 * t * (x2 - cx)
  const ty = 2 * (1 - t) * (cy - y1) + 2 * t * (y2 - cy)
  const angle = (Math.atan2(ty, tx) * 180) / Math.PI
  return { d, midX: px, midY: py, angle }
}

export default function TravelMap({ placesRaw }: { placesRaw: string }) {
  const places = useMemo(() => parseTravelPlaces(placesRaw), [placesRaw])
  const home = useMemo(
    () =>
      places.find((p) => p.code === 'SYD' || p.tag.toLowerCase().includes('home')) ??
      places[0],
    [places]
  )
  const [activeCode, setActiveCode] = useState<string>(
    places.find((p) => p.code === 'HND')?.code ?? places[1]?.code ?? places[0]?.code ?? 'SYD'
  )

  const activePlace = useMemo(
    () => places.find((p) => p.code === activeCode) ?? places[0],
    [places, activeCode]
  )

  if (!home || !activePlace) return null

  const homePt = project(home.lat, home.lng)
  const activePt = project(activePlace.lat, activePlace.lng)
  const isHomeSelected = activePlace.code === home.code
  const distanceKm = isHomeSelected ? 0 : haversineKm(home, activePlace)
  const activeArc = !isHomeSelected ? buildArc(homePt, activePt) : null

  return (
    <div className="infra-panel overflow-hidden rounded-3xl p-5 sm:p-7">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            <Compass size={13} /> Interactive Travel Map
          </p>
          <h3 className="display mt-1 text-2xl font-semibold text-ink">
            Routes & places I&apos;ve explored.
          </h3>
          <p className="mt-1 text-sm text-ink-2">
            Click or hover any pin across Asia-Pacific to trace the flight route from Sydney.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-ink-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-accent" /> Home Base (SYD)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Roots (Nepal)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-ink" /> Visited ({places.length - 1})
          </span>
        </div>
      </div>

      {/* Map + Boarding Pass Details Layout */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Interactive SVG Map Canvas */}
        <div className="relative overflow-hidden rounded-2xl border border-black/[0.07] bg-gradient-to-br from-[#F4F8FD] via-[#EEF4FB] to-[#E6EFF9] lg:col-span-8">
          <svg
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive travel map showing Sydney, Nepal, New Zealand, Singapore, Japan, Hong Kong, and Shenzhen"
          >
            <defs>
              <filter id="land-shadow" x="-5%" y="-5%" width="110%" height="110%">
                <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.06" />
              </filter>
              <linearGradient id="route-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.45" />
                <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="1" />
              </linearGradient>
            </defs>

            {/* Subtle latitude / longitude graticule */}
            <g stroke="#CBD5E1" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="3 5">
              {[-30, -15, 0, 15, 30, 45].map((lat) => {
                const [, y] = project(lat, MIN_LNG)
                return <line key={`lat-${lat}`} x1={0} y1={y} x2={MAP_W} y2={y} />
              })}
              {[80, 100, 120, 140, 160, 180].map((lng) => {
                const [x] = project(0, lng)
                return <line key={`lng-${lng}`} x1={x} y1={0} x2={x} y2={MAP_H} />
              })}
            </g>

            {/* Equator subtle label */}
            <text
              x={14}
              y={project(0, MIN_LNG)[1] - 5}
              fill="#94A3B8"
              fontSize="9"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              0° EQUATOR
            </text>

            {/* Asia-Pacific Landmasses */}
            <g filter="url(#land-shadow)">
              {LANDMASSES.map((land) => (
                <path
                  key={land.id}
                  d={polyPath(land.coords)}
                  fill="#FFFFFF"
                  stroke="#CFDCEB"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              ))}
            </g>

            {/* Subtle Inactive Flight Arcs */}
            <g fill="none">
              {places
                .filter((p) => p.code !== home.code)
                .map((p) => {
                  const arc = buildArc(homePt, project(p.lat, p.lng))
                  const isActive = p.code === activePlace.code
                  return (
                    <path
                      key={`arc-bg-${p.code}`}
                      d={arc.d}
                      stroke={isActive ? 'rgb(var(--accent))' : '#64748B'}
                      strokeOpacity={isActive ? 0.18 : 0.22}
                      strokeWidth={isActive ? 2.4 : 1.2}
                      strokeDasharray={isActive ? undefined : '4 5'}
                    />
                  )
                })}
            </g>

            {/* Animated Active Flight Route + Gliding Jet Marker */}
            {activeArc && (
              <g key={`active-route-${activePlace.code}`}>
                <motion.path
                  d={activeArc.d}
                  fill="none"
                  stroke="url(#route-grad)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={100}
                  initial={{ strokeDashoffset: 100, opacity: 0.35 }}
                  animate={{ strokeDashoffset: 0, opacity: 1 }}
                  transition={{ duration: 0.75, ease }}
                />
                <motion.g
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.35, ease }}
                  transform={`translate(${activeArc.midX}, ${activeArc.midY}) rotate(${activeArc.angle})`}
                >
                  <circle r="11" fill="rgb(var(--accent))" fillOpacity="0.14" />
                  <path
                    d="M-5 -1.2 L1.5 -1.2 L4.5 -5.5 L6 -5.5 L4.2 -1.2 L7.2 -1.2 L8.8 -3 L9.8 -3 L8.8 0 L9.8 3 L8.8 3 L7.2 1.2 L4.2 1.2 L6 5.5 L4.5 5.5 L1.5 1.2 L-5 1.2 L-6.8 0 Z"
                    fill="rgb(var(--accent))"
                    transform="scale(0.95) rotate(180)"
                  />
                </motion.g>
              </g>
            )}

            {/* Interactive Destination Pins */}
            {places.map((p) => {
              const [x, y] = project(p.lat, p.lng)
              const isSelected = p.code === activePlace.code
              const isHome = p.code === home.code
              const isRoots = p.tag.toLowerCase().includes('root')
              const fill = isHome ? 'rgb(var(--accent))' : isRoots ? '#D97706' : '#1D1D1F'
              const offset = LABEL_OFFSETS[p.code] ?? { dx: 11, dy: -8, anchor: 'start' }

              return (
                <g
                  key={p.code}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveCode(p.code)}
                  onClick={() => setActiveCode(p.code)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${p.city}, ${p.country} (${p.code})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setActiveCode(p.code)
                    }
                  }}
                >
                  {/* Animated beacon ring for Home or Selected pin */}
                  {(isSelected || isHome) && (
                    <motion.circle
                      r={isSelected ? 16 : 12}
                      fill={isSelected ? 'rgb(var(--accent))' : fill}
                      fillOpacity="0.16"
                      initial={{ scale: 0.7, opacity: 0.5 }}
                      animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.35, 0.1, 0.35] }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}

                  {/* Hit area */}
                  <circle r="18" fill="transparent" />

                  {/* Pin outer halo + core */}
                  <circle
                    r={isSelected ? 7.5 : 5.5}
                    fill="#FFFFFF"
                    stroke={isSelected ? 'rgb(var(--accent))' : fill}
                    strokeWidth={isSelected ? 2.6 : 2}
                  />
                  <circle
                    r={isSelected ? 3.8 : 2.6}
                    fill={isSelected ? 'rgb(var(--accent))' : fill}
                  />

                  {/* Crisp Airport Code Pill Label */}
                  <g transform={`translate(${offset.dx}, ${offset.dy})`}>
                    <text
                      textAnchor={offset.anchor || 'start'}
                      fill={isSelected ? 'rgb(var(--accent))' : '#1D1D1F'}
                      fontSize={isSelected ? '11.5' : '10'}
                      fontWeight={isSelected ? '700' : '600'}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3.5 }}
                    >
                      {p.code}
                    </text>
                  </g>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Apple Wallet–Style Boarding Pass / Destination Card */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePlace.code}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease }}
              className="flex h-full flex-col justify-between rounded-2xl border border-black/[0.08] bg-surface/80 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      activePlace.tag.toLowerCase().includes('root')
                        ? 'bg-amber-100 text-amber-800'
                        : isHomeSelected
                          ? 'bg-accent/15 text-accent'
                          : 'bg-white text-ink-2'
                    }`}
                  >
                    {activePlace.tag.toLowerCase().includes('root') ? (
                      <Mountain size={11} />
                    ) : (
                      <MapPin size={11} />
                    )}
                    {activePlace.tag}
                  </span>
                  <span className="font-mono text-xs font-semibold text-muted">
                    {activePlace.lat.toFixed(1)}°, {activePlace.lng.toFixed(1)}°
                  </span>
                </div>

                {/* Boarding-pass route header */}
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-4 py-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-muted">From</p>
                    <p className="font-display text-lg font-bold tracking-tight text-ink">
                      {home.code}
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col items-center">
                    <span className="font-mono text-[10px] font-medium text-accent">
                      {isHomeSelected ? 'HOME HUB' : `${distanceKm.toLocaleString()} km`}
                    </span>
                    <div className="mt-1 flex w-full items-center gap-1">
                      <span className="h-px flex-1 border-t border-dashed border-black/20" />
                      <Plane size={13} className="text-accent" />
                      <span className="h-px flex-1 border-t border-dashed border-black/20" />
                    </div>
                    <span className="mt-0.5 font-mono text-[10px] text-muted">
                      {formatFlightDuration(distanceKm)}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[10px] uppercase text-muted">
                      {isHomeSelected ? 'Base' : 'To'}
                    </p>
                    <p className="font-display text-lg font-bold tracking-tight text-accent">
                      {activePlace.code}
                    </p>
                  </div>
                </div>

                <h4 className="display mt-4 text-xl font-semibold text-ink">
                  {activePlace.city}
                </h4>
                <p className="text-xs font-medium text-muted">{activePlace.country}</p>

                <p className="mt-3 text-sm leading-relaxed text-ink-2">
                  {activePlace.note}
                </p>
              </div>

              <div className="mt-5 border-t border-black/[0.06] pt-3.5 text-[11px] text-muted">
                Tip: Tap any destination pill below to trace another route.
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Quick Destination Switcher Pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        {places.map((p) => {
          const active = p.code === activePlace.code
          return (
            <button
              key={p.code}
              type="button"
              onClick={() => setActiveCode(p.code)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? 'bg-ink text-white shadow-sm'
                  : 'border border-black/[0.08] bg-white text-ink-2 hover:border-black/20 hover:text-ink'
              }`}
            >
              <span className={`font-mono text-[10px] ${active ? 'text-white/75' : 'text-accent'}`}>
                {p.code}
              </span>
              <span>
                {p.code === 'SZX'
                  ? 'Shenzhen, China'
                  : p.country === p.city
                    ? p.city
                    : p.country}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
