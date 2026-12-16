import type L from 'leaflet'
import { useEffect, useState } from 'react'

// Graticule steps in degrees, finest first. The finest step that keeps labels at least
// MIN_GAP px apart is used, so labels never crowd at low zoom or on a phone.
const STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1]
const MIN_GAP = 64
// Labels closer than this to a corner are dropped so they never run past the neatline.
const CORNER = 28

interface Tick {
  pos: number
  label: string
}

interface Ticks {
  lat: Tick[]
  lon: Tick[]
}

const EMPTY: Ticks = { lat: [], lon: [] }

const fmtLat = (v: number) => `${Math.abs(v).toFixed(2)}°${v < 0 ? 'S' : 'N'}`
const fmtLon = (v: number) => `${Math.abs(v).toFixed(2)}°${v < 0 ? 'W' : 'E'}`

function measure(map: L.Map): Ticks {
  const size = map.getSize()
  if (!(size.x > 0 && size.y > 0)) return EMPTY
  const b = map.getBounds()
  if (!b.isValid()) return EMPTY
  const west = b.getWest()
  const east = b.getEast()
  const south = b.getSouth()
  const north = b.getNorth()
  if (!(east > west && north > south)) return EMPTY

  // Degrees per pixel on each axis; the coarser one sets the step for both.
  const perPx = Math.max((east - west) / size.x, (north - south) / size.y)
  const step = STEPS.find((s) => s / perPx >= MIN_GAP) ?? STEPS[STEPS.length - 1]

  const lon: Tick[] = []
  for (let n = Math.ceil(west / step); n * step <= east; n++) {
    const v = n * step
    const x = map.latLngToContainerPoint([south, v]).x
    if (x >= CORNER && x <= size.x - CORNER) lon.push({ pos: x, label: fmtLon(v) })
  }
  const lat: Tick[] = []
  for (let n = Math.ceil(south / step); n * step <= north; n++) {
    const v = n * step
    const y = map.latLngToContainerPoint([v, west]).y
    if (y >= CORNER && y <= size.y - CORNER) lat.push({ pos: y, label: fmtLat(v) })
  }
  return { lat, lon }
}

// Lat/lon tick labels in the margin around the map's neatline, kept in step with the
// view. Rendered outside the MapContainer so panning re-renders only the ticks.
export function MapNeatline({ map }: { map: L.Map | null }) {
  const [ticks, setTicks] = useState<Ticks>(EMPTY)

  useEffect(() => {
    if (!map) return
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setTicks(measure(map)))
    }
    update()
    map.on('move zoomend moveend resize viewreset', update)

    // The map box also changes size with the layout (e.g. the replay strip opening).
    let observer: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => map.invalidateSize({ pan: false }))
      observer.observe(map.getContainer())
    }
    return () => {
      cancelAnimationFrame(frame)
      map.off('move zoomend moveend resize viewreset', update)
      observer?.disconnect()
    }
  }, [map])

  return (
    <div className="wl-nl" aria-hidden="true">
      {ticks.lon.map((t) => (
        <span key={`n${t.label}`} className="wl-nl-tick wl-nl-n" style={{ left: t.pos }}>
          <span className="wl-num">{t.label}</span>
        </span>
      ))}
      {ticks.lon.map((t) => (
        <span key={`s${t.label}`} className="wl-nl-tick wl-nl-s" style={{ left: t.pos }}>
          <span className="wl-num">{t.label}</span>
        </span>
      ))}
      {ticks.lat.map((t) => (
        <span key={`w${t.label}`} className="wl-nl-tick wl-nl-w" style={{ top: t.pos }}>
          <span className="wl-num">{t.label}</span>
        </span>
      ))}
      {ticks.lat.map((t) => (
        <span key={`e${t.label}`} className="wl-nl-tick wl-nl-e" style={{ top: t.pos }}>
          <span className="wl-num">{t.label}</span>
        </span>
      ))}
    </div>
  )
}
