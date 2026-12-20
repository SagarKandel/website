'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Compass,
  Globe2,
  Layers,
  MapPin,
  Maximize2,
  Minus,
  Mountain,
  Plane,
  Plus,
  X,
} from 'lucide-react'
import type L from 'leaflet'
import { ease } from '@/components/ui/Reveal'
import { AustraliaFlag, NepalAustraliaBadge, NepalFlag } from '@/components/ui/CountryFlags'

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

type MapStyle = 'satellite' | 'light'

// Inline crisp SVG strings for Leaflet divIcons so Nepali & Australian flags render razor-sharp
const NEPAL_FLAG_HTML = `<svg viewBox="0 0 22 26" width="13" height="15" style="display:block;flex-shrink:0;" aria-hidden="true"><path d="M1.4 1.2 L19.6 10.6 L8.6 10.6 L20.4 24.6 L1.4 24.6 Z" fill="#DC143C" stroke="#003893" stroke-width="1.8" stroke-linejoin="miter"/><circle cx="6.7" cy="8.2" r="2.1" fill="#FFFFFF"/><circle cx="6.7" cy="7.5" r="1.5" fill="#DC143C"/><circle cx="7.4" cy="18.3" r="2.4" fill="#FFFFFF"/></svg>`

const AU_FLAG_HTML = `<svg viewBox="0 0 36 20" width="18" height="11" style="display:block;flex-shrink:0;border-radius:2px;" aria-hidden="true"><rect width="36" height="20" fill="#012169"/><g clip-path="inset(0 18px 10px 0)"><path d="M0 0 L18 10 M18 0 L0 10" stroke="#FFFFFF" stroke-width="2.4"/><path d="M0 0 L18 10 M18 0 L0 10" stroke="#E4002B" stroke-width="1.1"/><path d="M9 0 V10 M0 5 H18" stroke="#FFFFFF" stroke-width="3.6"/><path d="M9 0 V10 M0 5 H18" stroke="#E4002B" stroke-width="2"/></g><circle cx="9" cy="15.2" r="2.1" fill="#FFFFFF"/><circle cx="27" cy="4.2" r="1.15" fill="#FFFFFF"/><circle cx="31.5" cy="8.2" r="1.15" fill="#FFFFFF"/><circle cx="23.2" cy="9.4" r="1.15" fill="#FFFFFF"/><circle cx="27.2" cy="15.6" r="1.15" fill="#FFFFFF"/><circle cx="29.4" cy="11.4" r="0.8" fill="#FFFFFF"/></svg>`

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Generate smooth curved geographic arc points between two lat/lng coordinates */
function curvedArcPoints(
  from: [number, number],
  to: [number, number],
  bend = 0.16,
  segments = 64
): [number, number][] {
  const [lat1, lng1] = from
  const [lat2, lng2] = to
  const midLat = (lat1 + lat2) / 2
  const midLng = (lng1 + lng2) / 2
  const dLat = lat2 - lat1
  const dLng = lng2 - lng1
  // Perpendicular offset for graceful aviation great-circle arc
  const ctrlLat = midLat + dLng * bend
  const ctrlLng = midLng - dLat * bend * 0.45

  const pts: [number, number][] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const inv = 1 - t
    const lat = inv * inv * lat1 + 2 * inv * t * ctrlLat + t * t * lat2
    const lng = inv * inv * lng1 + 2 * inv * t * ctrlLng + t * t * lng2
    pts.push([lat, lng])
  }
  return pts
}

/** Compute visual rotation angle (degrees clockwise from North/up) for a jet SVG pointing right by default */
function computeScreenBearing(
  map: L.Map,
  a: [number, number],
  b: [number, number]
): number {
  const p1 = map.latLngToLayerPoint(a)
  const p2 = map.latLngToLayerPoint(b)
  return (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI
}

function isRootsPlace(p: TravelPlace): boolean {
  const t = p.tag.toLowerCase()
  return p.code === 'BHR' || p.code === 'KTM' || t.includes('born') || t.includes('root')
}

function isHomePlace(p: TravelPlace): boolean {
  const t = p.tag.toLowerCase()
  return p.code === 'SYD' || t.includes('based') || t.includes('home')
}

function getPlaceShortLabel(p: TravelPlace): string {
  if (p.code === 'BHR' || p.code === 'KTM') return 'Bharatpur, Nepal'
  if (p.code === 'SYD') return 'Sydney, AU'
  if (p.code === 'AKL') return 'New Zealand'
  if (p.code === 'HND') return 'Japan'
  if (p.code === 'SZX') return 'Shenzhen, China'
  if (p.code === 'HKG') return 'Hong Kong'
  if (p.code === 'SIN') return 'Singapore'
  return p.city
}

export default function TravelMap({ placesRaw }: { placesRaw: string }) {
  const places = useMemo(() => parseTravelPlaces(placesRaw), [placesRaw])
  const roots = useMemo(() => places.find(isRootsPlace) ?? places[0], [places])
  const home = useMemo(() => places.find(isHomePlace) ?? places[1] ?? places[0], [places])

  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const tileLayersRef = useRef<{
    satellite: L.LayerGroup | null
    light: L.TileLayer | null
  }>({ satellite: null, light: null })

  const [mapStyle, setMapStyle] = useState<MapStyle>('satellite')
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [mapReady, setMapReady] = useState(false)

  const selectedPlace = useMemo(
    () => (selectedCode ? places.find((p) => p.code === selectedCode) ?? null : null),
    [places, selectedCode]
  )

  const fitAllPlaces = useCallback(() => {
    const map = mapRef.current
    if (!map || places.length === 0) return
    const bounds = places.map((p) => [p.lat, p.lng] as [number, number])
    setSelectedCode(null)
    map.flyToBounds(bounds, {
      paddingTopLeft: [52, 52],
      paddingBottomRight: [52, 52],
      maxZoom: 5,
      duration: 0.9,
    })
  }, [places])

  const focusPlace = useCallback((place: TravelPlace) => {
    setSelectedCode(place.code)
    const map = mapRef.current
    if (!map) return
    const zoom = place.code === 'HKG' || place.code === 'SZX' ? 9 : 6
    map.flyTo([place.lat, place.lng], zoom, { duration: 0.95 })
  }, [])

  // Mount interactive Leaflet GEO Satellite map client-side
  useEffect(() => {
    const container = mapContainerRef.current
    if (!container || places.length === 0) return

    let cancelled = false
    let rafId = 0

    ;(async () => {
      const Leaflet = (await import('leaflet')).default
      if (cancelled || !mapContainerRef.current) return

      const map = Leaflet.map(mapContainerRef.current, {
        zoomControl: false,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        dragging: true,
        touchZoom: true,
        worldCopyJump: true,
        minZoom: 2,
        maxZoom: 16,
        attributionControl: true,
      })

      mapRef.current = map

      // Real GEO Satellite imagery (Esri World Imagery) + crisp Boundaries & Place Labels overlay
      const satelliteBase = Leaflet.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Satellite &copy; Esri, Maxar, Earthstar Geographics',
          maxZoom: 17,
        }
      )
      const satelliteLabels = Leaflet.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '',
          maxZoom: 17,
          opacity: 0.92,
        }
      )
      const satelliteGroup = Leaflet.layerGroup([satelliteBase, satelliteLabels])

      // Clean Apple-like light map alternative
      const lightLayer = Leaflet.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 18,
        }
      )

      tileLayersRef.current = { satellite: satelliteGroup, light: lightLayer }
      satelliteGroup.addTo(map)

      // Fit ALL 7 places simultaneously right on load
      const allCoords = places.map((p) => [p.lat, p.lng] as [number, number])
      map.fitBounds(Leaflet.latLngBounds(allCoords), {
        paddingTopLeft: [48, 52],
        paddingBottomRight: [48, 52],
        maxZoom: 5,
      })

      // 1. Draw subtle global network curves connecting all visited destinations to Sydney
      const nepalAustraliaArc =
        roots && home && roots.code !== home.code
          ? curvedArcPoints([roots.lat, roots.lng], [home.lat, home.lng], 0.18, 72)
          : null

      if (home) {
        places
          .filter((p) => p.code !== home.code && (!roots || p.code !== roots.code))
          .forEach((p, idx) => {
            const bend = idx % 2 === 0 ? 0.14 : -0.14
            const arcPts = curvedArcPoints([home.lat, home.lng], [p.lat, p.lng], bend, 48)
            Leaflet.polyline(arcPts, {
              color: '#38BDF8',
              weight: 1.75,
              opacity: 0.62,
              dashArray: '5 7',
              interactive: false,
            }).addTo(map)
          })
      }

      // 2. Highlight the Nepal (Bharatpur) ↔ Australia (Sydney) roots-to-home arc prominently
      if (nepalAustraliaArc) {
        // Soft outer glow
        Leaflet.polyline(nepalAustraliaArc, {
          color: '#FBBF24',
          weight: 7,
          opacity: 0.24,
          interactive: false,
        }).addTo(map)

        // Crisp core line
        Leaflet.polyline(nepalAustraliaArc, {
          color: '#FDE68A',
          weight: 2.8,
          opacity: 0.96,
          interactive: false,
        }).addTo(map)
      }

      // 3. Add all 7 destination pins simultaneously with flags & clean labels
      places.forEach((place) => {
        const isRoots = isRootsPlace(place)
        const isHome = isHomePlace(place)
        const label = escapeHtml(getPlaceShortLabel(place))

        // Nudge adjacent Hong Kong / Shenzhen labels cleanly so both stay legible when zoomed out
        const labelPositionStyle =
          place.code === 'SZX'
            ? 'bottom: 18px; left: 50%; transform: translateX(-82%);'
            : place.code === 'HKG'
              ? 'top: 18px; left: 50%; transform: translateX(-18%);'
              : 'bottom: 18px; left: 50%; transform: translateX(-50%);'

        const dotColor = isRoots ? '#F59E0B' : isHome ? '#0071E3' : '#38BDF8'
        const ringColor = isRoots
          ? 'rgba(245, 158, 11, 0.55)'
          : isHome
            ? 'rgba(0, 113, 227, 0.55)'
            : 'rgba(56, 189, 248, 0.45)'

        const flagHtml = isRoots ? NEPAL_FLAG_HTML : isHome ? AU_FLAG_HTML : ''
        const badgeBg = isRoots
          ? 'rgba(120, 53, 15, 0.88)'
          : isHome
            ? 'rgba(12, 37, 74, 0.9)'
            : 'rgba(15, 23, 42, 0.84)'
        const badgeBorder = isRoots
          ? 'rgba(251, 191, 36, 0.7)'
          : isHome
            ? 'rgba(96, 165, 250, 0.75)'
            : 'rgba(255, 255, 255, 0.28)'

        const markerHtml = `
          <div style="position:relative;width:16px;height:16px;cursor:pointer;">
            ${
              isRoots || isHome
                ? `<span class="sk-map-pulse" style="position:absolute;left:50%;top:50%;width:26px;height:26px;border-radius:9999px;background:${ringColor};pointer-events:none;"></span>`
                : ''
            }
            <span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:${isRoots || isHome ? 14 : 11}px;height:${isRoots || isHome ? 14 : 11}px;border-radius:9999px;background:${dotColor};border:2.5px solid #FFFFFF;box-shadow:0 2px 10px rgba(0,0,0,0.45);"></span>
            <div style="position:absolute;${labelPositionStyle}display:inline-flex;align-items:center;gap:5px;white-space:nowrap;padding:3px 8px;border-radius:9999px;background:${badgeBg};border:1px solid ${badgeBorder};color:#FFFFFF;font-size:11px;font-weight:600;letter-spacing:-0.01em;box-shadow:0 4px 14px rgba(0,0,0,0.38);backdrop-filter:blur(8px);pointer-events:auto;">
              ${flagHtml}
              <span>${label}</span>
            </div>
          </div>
        `

        const icon = Leaflet.divIcon({
          html: markerHtml,
          className: 'sk-custom-pin',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        })

        const marker = Leaflet.marker([place.lat, place.lng], {
          icon,
          zIndexOffset: isRoots || isHome ? 500 : 250,
        }).addTo(map)

        marker.on('click', () => {
          setSelectedCode(place.code)
          const zoom = place.code === 'HKG' || place.code === 'SZX' ? 9 : 6
          map.flyTo([place.lat, place.lng], zoom, { duration: 0.9 })
        })
      })

      // 4. Animated Airbus widebody plane gliding across the live satellite map!
      // Builds a smooth continuous loop: Roots (Bharatpur) -> Home (Sydney) -> NZ -> Japan -> HK -> Singapore -> Roots
      const middleCodes = ['AKL', 'HND', 'HKG', 'SIN']
      const middlePlaces = middleCodes
        .map((c) => places.find((p) => p.code === c))
        .filter((p): p is TravelPlace => Boolean(p))
      const tourWaypoints = [
        ...(roots ? [roots] : []),
        ...(home && (!roots || home.code !== roots.code) ? [home] : []),
        ...middlePlaces,
        ...(roots ? [roots] : home ? [home] : []),
      ]

      const planePath: [number, number][] = []
      if (tourWaypoints.length >= 2) {
        for (let i = 0; i < tourWaypoints.length - 1; i++) {
          const from = tourWaypoints[i]
          const to = tourWaypoints[i + 1]
          const seg = curvedArcPoints([from.lat, from.lng], [to.lat, to.lng], 0.16, 60)
          planePath.push(...(i === 0 ? seg : seg.slice(1)))
        }
      } else if (nepalAustraliaArc) {
        planePath.push(...nepalAustraliaArc)
      }

      if (planePath.length > 2) {
        const planeIconHtml = `
          <div class="sk-plane-rotator" style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.65));will-change:transform;">
            <span style="position:absolute;width:30px;height:30px;border-radius:9999px;background:radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(56,189,248,0) 70%);"></span>
            <svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
              <path d="M25.5 14C25.5 13.05 24.4 12.45 22.8 12.45H17.1L11.2 3.4H8.9L11.8 12.45H6.5L4.3 9.35H2.6L3.9 14L2.6 18.65H4.3L6.5 15.55H11.8L8.9 24.6H11.2L17.1 15.55H22.8C24.4 15.55 25.5 14.95 25.5 14Z" fill="#FFFFFF" stroke="#0071E3" stroke-width="1.2" stroke-linejoin="round"/>
            </svg>
          </div>
        `

        const planeIcon = Leaflet.divIcon({
          html: planeIconHtml,
          className: 'sk-plane-icon',
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        })

        const planeMarker = Leaflet.marker(planePath[0], {
          icon: planeIcon,
          interactive: false,
          zIndexOffset: 1000,
        }).addTo(map)

        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches

        const totalSteps = planePath.length - 1
        const loopDurationMs = 34000 // Graceful cruise across all Asia-Pacific destinations
        let startTs = performance.now()

        const animatePlane = (now: number) => {
          if (cancelled) return
          const progress = prefersReduced ? 0.08 : ((now - startTs) % loopDurationMs) / loopDurationMs
          const exactIdx = progress * totalSteps
          const idx = Math.floor(exactIdx)
          const frac = exactIdx - idx
          const pA = planePath[idx]
          const pB = planePath[Math.min(idx + 1, totalSteps)]

          const lat = pA[0] + (pB[0] - pA[0]) * frac
          const lng = pA[1] + (pB[1] - pA[1]) * frac
          planeMarker.setLatLng([lat, lng])

          const el = planeMarker.getElement()?.querySelector<HTMLElement>('.sk-plane-rotator')
          if (el) {
            const angle = computeScreenBearing(map, pA, pB)
            el.style.transform = `rotate(${angle.toFixed(1)}deg)`
          }

          if (!prefersReduced) {
            rafId = requestAnimationFrame(animatePlane)
          }
        }

        // Kick off immediately so plane is visible & oriented on first frame
        animatePlane(startTs)
      }

      setMapReady(true)
    })()

    return () => {
      cancelled = true
      if (rafId) cancelAnimationFrame(rafId)
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
      tileLayersRef.current = { satellite: null, light: null }
    }
  }, [places, roots, home])

  // Switch between Satellite GEO Imagery and Clean Light Map seamlessly
  useEffect(() => {
    const map = mapRef.current
    const { satellite, light } = tileLayersRef.current
    if (!map || !satellite || !light) return

    if (mapStyle === 'satellite') {
      if (map.hasLayer(light)) map.removeLayer(light)
      if (!map.hasLayer(satellite)) satellite.addTo(map)
    } else {
      if (map.hasLayer(satellite)) map.removeLayer(satellite)
      if (!map.hasLayer(light)) light.addTo(map)
    }
  }, [mapStyle])

  if (places.length === 0) return null

  return (
    <div className="infra-panel overflow-hidden rounded-3xl p-5 sm:p-7">
      {/* Header Row: Title + Nepal -> Australia Flag Badge */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            <Globe2 size={13} /> Live GEO Satellite Travel Map
          </p>
          <h3 className="display mt-1 text-2xl font-semibold text-ink">
            Everywhere I&apos;ve lived &amp; explored — all at once.
          </h3>
          <p className="mt-1 text-sm text-ink-2">
            Scroll to zoom, drag to explore real satellite terrain, or tap any pin to fly in.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <NepalAustraliaBadge />
        </div>
      </div>

      {/* Legend Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] font-medium text-ink-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1">
            <NepalFlag className="h-3.5 w-3" />
            <span>Born: Bharatpur, Chitwan</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1">
            <AustraliaFlag className="h-3.5 w-5 rounded-[2px]" />
            <span>Based: Sydney, Australia</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            <span>Visited ({places.filter((p) => !isRootsPlace(p) && !isHomePlace(p)).length} countries)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1">
            <Plane size={11} className="text-accent" />
            <span>Live Airbus Flight Track</span>
          </span>
        </div>

        <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
          Scroll wheel / pinch to zoom · Drag to pan
        </span>
      </div>

      {/* Full-Width Interactive GEO Satellite Map Viewport */}
      <div className="relative mt-4 overflow-hidden rounded-2xl border border-black/[0.09] bg-[#0B1628] shadow-inner">
        <div
          ref={mapContainerRef}
          className="h-[440px] w-full sm:h-[520px] lg:h-[560px]"
          aria-label="Interactive GEO satellite map displaying Bharatpur Chitwan Nepal, Sydney Australia, New Zealand, Singapore, Japan, Hong Kong, and Shenzhen China"
        />

        {/* Subtle Loading Skeleton */}
        {!mapReady && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0B1628]/80 text-xs font-medium text-white/80">
            <Compass size={16} className="mr-2 animate-spin text-sky-400" />
            Loading satellite imagery…
          </div>
        )}

        {/* Top-Left Layer Switcher (Satellite vs Clean Map) */}
        <div className="absolute left-3.5 top-3.5 z-[450] flex items-center gap-1 rounded-full border border-white/20 bg-slate-900/75 p-1 text-xs font-medium text-white shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={() => setMapStyle('satellite')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-all ${
              mapStyle === 'satellite'
                ? 'bg-white text-ink shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Globe2 size={12} /> Satellite
          </button>
          <button
            type="button"
            onClick={() => setMapStyle('light')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-all ${
              mapStyle === 'light'
                ? 'bg-white text-ink shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Layers size={12} /> Clean Map
          </button>
        </div>

        {/* Top-Right Interactive Zoom + Show-All Controls */}
        <div className="absolute right-3.5 top-3.5 z-[450] flex flex-col gap-1.5">
          <button
            type="button"
            onClick={fitAllPlaces}
            title="Show all 7 places"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-900/75 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-slate-800/90"
          >
            <Maximize2 size={12} /> Show All
          </button>
          <div className="ml-auto flex flex-col overflow-hidden rounded-xl border border-white/20 bg-slate-900/75 text-white shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in"
              className="flex h-8 w-8 items-center justify-center border-b border-white/15 transition-colors hover:bg-white/15"
            >
              <Plus size={14} />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out"
              className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-white/15"
            >
              <Minus size={14} />
            </button>
          </div>
        </div>

        {/* Floating Apple Frosted Detail Popover when a pin/chip is clicked */}
        <AnimatePresence>
          {selectedPlace && (
            <motion.div
              key={selectedPlace.code}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.25, ease }}
              className="absolute bottom-3.5 left-3.5 right-3.5 z-[450] max-w-md rounded-2xl border border-white/50 bg-white/95 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.32)] backdrop-blur-xl sm:right-auto"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  {isRootsPlace(selectedPlace) ? (
                    <NepalFlag className="h-5 w-4" />
                  ) : isHomePlace(selectedPlace) ? (
                    <AustraliaFlag className="h-4 w-6 rounded-[2px]" />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-accent">
                      <MapPin size={13} />
                    </span>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-display text-base font-semibold text-ink">
                        {selectedPlace.city}
                      </h4>
                      <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                        {selectedPlace.tag}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-muted">
                      {selectedPlace.country} · {selectedPlace.lat.toFixed(2)}°, {selectedPlace.lng.toFixed(2)}°
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCode(null)}
                  aria-label="Close place details"
                  className="rounded-full p-1 text-muted transition-colors hover:bg-surface hover:text-ink"
                >
                  <X size={15} />
                </button>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-2 sm:text-[13px]">
                {selectedPlace.note}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-2.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                  {isRootsPlace(selectedPlace) ? <Mountain size={12} className="text-amber-600" /> : <Compass size={12} className="text-accent" />}
                  {selectedPlace.code}
                </span>
                <button
                  type="button"
                  onClick={fitAllPlaces}
                  className="text-[11px] font-semibold text-accent hover:underline"
                >
                  Zoom back to all places →
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* All 7 Places Quick-Fly Bar (Click any to fly in, or click All to reset) */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={fitAllPlaces}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
            selectedCode === null
              ? 'bg-ink text-white shadow-sm'
              : 'border border-black/[0.08] bg-white text-ink-2 hover:border-black/20 hover:text-ink'
          }`}
        >
          <Globe2 size={12} />
          All ({places.length})
        </button>

        {places.map((p) => {
          const active = p.code === selectedCode
          const isRoots = isRootsPlace(p)
          const isHome = isHomePlace(p)
          return (
            <button
              key={p.code}
              type="button"
              onClick={() => focusPlace(p)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? 'bg-accent text-white shadow-sm'
                  : 'border border-black/[0.08] bg-white text-ink-2 hover:border-black/20 hover:text-ink'
              }`}
            >
              {isRoots && <NepalFlag className="h-3.5 w-3" />}
              {isHome && <AustraliaFlag className="h-3 w-4.5 rounded-[2px]" />}
              <span>{getPlaceShortLabel(p)}</span>
              {isRoots && (
                <span className={`text-[10px] ${active ? 'text-white/80' : 'text-amber-700'}`}>
                  · Born
                </span>
              )}
              {isHome && (
                <span className={`text-[10px] ${active ? 'text-white/80' : 'text-accent'}`}>
                  · Home
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
