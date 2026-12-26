'use client'

import * as React from 'react'
import { Map as MapLibre, Marker, setWorkerUrl, type GeoJSONSource } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Minus, Plus } from 'lucide-react'
import { PIN_RADIUS_M, type GeoPoint } from '@shared/shop-editor/location'
import { cn } from '@/lib/utils'

/**
 * PROJ-7 "Ort" (2026-12-25): the map of the shop (MapLibre with the free OpenFreeMap tiles,
 * OpenStreetMap data – no key, no account). Loaded only in the browser (see shop-map.tsx).
 * - Normal: the black shop pin at its place; drag to look around, + / − to zoom.
 * - Adjusting: the pin stays in the middle, the map moves underneath; a dashed circle shows
 *   how far the pin may go from the found address. `onMove` reports the middle.
 */

setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString())

const STYLE = 'https://tiles.openfreemap.org/styles/positron'
const RADIUS_SOURCE = 'pin-radius'

/** The black round pin with the shop symbol (same look as the pin in the middle while adjusting) */
export const PIN_CLASS =
  'flex h-12 w-12 items-center justify-center rounded-full bg-ink text-snow shadow-[0_2px_10px_rgba(0,0,0,0.25)] ring-[3px] ring-snow'
const PIN_SVG =
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/></svg>'

export function PinSymbol() {
  // Fixed icon markup, no user content
  return <span className={PIN_CLASS} dangerouslySetInnerHTML={{ __html: PIN_SVG }} />
}

/** A circle as a polygon (64 corners) around a point, `radius` in metres */
function circle(center: GeoPoint, radius: number) {
  const coords: [number, number][] = []
  const dLat = radius / 111320
  const dLon = radius / (111320 * Math.cos((center.latitude * Math.PI) / 180))
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * 2 * Math.PI
    coords.push([center.longitude + dLon * Math.cos(t), center.latitude + dLat * Math.sin(t)])
  }
  return { type: 'Feature' as const, properties: {}, geometry: { type: 'Polygon' as const, coordinates: [coords] } }
}

/** Shop dot for the 56-px tile: ink with a white edge, like the pin but small */
const TINY_PIN_CLASS = 'block h-3 w-3 rounded-full border-2 border-white bg-ink shadow-[0_1px_3px_rgba(0,0,0,0.35)]'

export interface ShopMapViewProps {
  point: GeoPoint
  anchor?: GeoPoint | null
  adjusting?: boolean
  onMove?: (center: GeoPoint) => void
  /** Small preview (card): no moving, no buttons */
  preview?: boolean
  /** Very small preview (folded column, 56 px): a dot instead of the shop pin, a little further out */
  tiny?: boolean
  className?: string
}

export default function ShopMapView({ point, anchor = null, adjusting = false, onMove, preview = false, tiny = false, className }: ShopMapViewProps) {
  const container = React.useRef<HTMLDivElement>(null)
  const map = React.useRef<MapLibre | null>(null)
  const marker = React.useRef<Marker | null>(null)
  const moveRef = React.useRef(onMove)
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    moveRef.current = onMove
  }, [onMove])

  // Create the map once
  React.useEffect(() => {
    if (!container.current) return
    const m = new MapLibre({
      container: container.current,
      style: STYLE,
      center: [point.longitude, point.latitude],
      zoom: tiny ? 13 : preview ? 14 : 16,
      interactive: !preview,
      attributionControl: preview ? false : { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      scrollZoom: false,
      cooperativeGestures: false,
    })
    const el = document.createElement('div')
    el.innerHTML = tiny ? `<span class="${TINY_PIN_CLASS}"></span>` : `<span class="${PIN_CLASS}">${PIN_SVG}</span>`
    marker.current = new Marker({ element: el }).setLngLat([point.longitude, point.latitude]).addTo(m)
    m.on('load', () => {
      m.addSource(RADIUS_SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      m.addLayer({ id: 'pin-radius-fill', type: 'fill', source: RADIUS_SOURCE, paint: { 'fill-color': '#222222', 'fill-opacity': 0.06 } })
      m.addLayer({
        id: 'pin-radius-line',
        type: 'line',
        source: RADIUS_SOURCE,
        paint: { 'line-color': '#222222', 'line-width': 2, 'line-dasharray': [1, 2] },
      })
      setReady(true)
    })
    m.on('move', () => {
      const c = m.getCenter()
      moveRef.current?.({ latitude: c.lat, longitude: c.lng })
    })
    map.current = m
    return () => {
      m.remove()
      map.current = null
      marker.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- created once; point changes are handled below
  }, [preview, tiny])

  // Follow a new saved point (e.g. after "Speichern" or a new address)
  React.useEffect(() => {
    marker.current?.setLngLat([point.longitude, point.latitude])
    if (!adjusting) map.current?.easeTo({ center: [point.longitude, point.latitude], duration: 400 })
  }, [point.latitude, point.longitude, adjusting])

  // Adjusting: hide the marker (the pin stands in the middle), show the dashed circle
  React.useEffect(() => {
    const m = map.current
    if (!m || !ready) return
    const el = marker.current?.getElement()
    el?.classList.toggle('invisible', adjusting)
    const source = m.getSource(RADIUS_SOURCE) as GeoJSONSource | undefined
    source?.setData({ type: 'FeatureCollection', features: adjusting && anchor ? [circle(anchor, PIN_RADIUS_M)] : [] })
    if (adjusting) m.scrollZoom.enable({ around: 'center' })
    else m.scrollZoom.disable()
  }, [adjusting, anchor, ready])

  const zoomButton =
    'flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring'

  return (
    <div className={cn('relative overflow-hidden bg-paper', className)}>
      {/* h-full/w-full: MapLibre's CSS makes the container position:relative, so inset alone would leave it 0 px high */}
      <div ref={container} className="absolute inset-0 h-full w-full" />
      {adjusting && (
        <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <PinSymbol />
        </span>
      )}
      {!preview && (
        <div className="absolute bottom-10 left-4 flex flex-col overflow-hidden rounded-xl bg-snow shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
          <button type="button" onClick={() => map.current?.zoomIn()} aria-label="Vergrößern" className={zoomButton}>
            <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <span className="mx-2 h-px bg-linen" aria-hidden="true" />
          <button type="button" onClick={() => map.current?.zoomOut()} aria-label="Verkleinern" className={zoomButton}>
            <Minus className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
