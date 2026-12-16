import L from 'leaflet'
import { useState } from 'react'
import { AttributionControl, MapContainer, Marker, ScaleControl, TileLayer, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { Hotspot, SnapshotHotspot } from '../types/contract'
import { markerSvg, type Level } from './levels'
import { MapNeatline } from './MapNeatline'
import type { Theme } from './theme'

const DELHI_CENTER: [number, number] = [28.62, 77.2]

// One divIcon per (level, selected, pump count). The ripple (CRITICAL) and the pump
// badge live inside the icon's html, so each hotspot stays exactly one marker.
const icons = new Map<string, L.DivIcon>()
function iconFor(level: Level, selected: boolean, pumps: number): L.DivIcon {
  const key = `${level}|${selected}|${pumps}`
  let icon = icons.get(key)
  if (!icon) {
    const size = selected ? 30 : 22
    const classes = ['wl-marker', `wl-marker-${level.toLowerCase()}`]
    if (selected) classes.push('wl-marker-selected')
    if (pumps > 0) classes.push('wl-marker-pumped')
    const ripple = level === 'CRITICAL' ? '<span class="wl-ripple"></span>' : ''
    const badge = pumps > 0 ? `<span class="wl-pump-badge wl-num">${pumps}</span>` : ''
    icon = L.divIcon({
      html: `${ripple}${markerSvg(level, size)}${badge}`,
      className: classes.join(' '),
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      tooltipAnchor: [0, -size / 2 - 4],
    })
    icons.set(key, icon)
  }
  return icon
}

// Ground-truth flood report: a dashed ring (--report) drawn around the hotspot marker.
const REPORT_SIZE = 40
const reportIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="${REPORT_SIZE}" height="${REPORT_SIZE}" aria-hidden="true"><circle class="wl-report-ring-c" cx="${REPORT_SIZE / 2}" cy="${REPORT_SIZE / 2}" r="${REPORT_SIZE / 2 - 3}"/></svg>`,
  className: 'wl-report-ring',
  iconSize: [REPORT_SIZE, REPORT_SIZE],
  iconAnchor: [REPORT_SIZE / 2, REPORT_SIZE / 2],
  tooltipAnchor: [0, -REPORT_SIZE / 2],
})

// OSM standard tiles, muted per theme by a CSS filter on the tile pane (map.css).
// Not CARTO: basemaps.cartocdn.com now serves an "API KEY REQUIRED" image without a key.
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

export interface ReportPin {
  hotspot_id: string
  label: string
}

interface Props {
  hotspots: Hotspot[]
  scores: Map<string, SnapshotHotspot>
  selectedId?: string | null
  onSelect?: (id: string) => void
  pumpsById?: Map<string, number>
  reports?: ReportPin[]
  theme: Theme
}

export function HotspotMap({ hotspots, scores, selectedId, onSelect, pumpsById, reports, theme }: Props) {
  const [map, setMap] = useState<L.Map | null>(null)
  const byId = new Map(hotspots.map((h) => [h.hotspot_id, h]))
  return (
    <div className="wl-map-frame" data-tiles={theme}>
      <div className="wl-neat">
        <MapContainer
          ref={setMap}
          center={DELHI_CENTER}
          zoom={11}
          className="wl-map"
          scrollWheelZoom
          attributionControl={false}
        >
          <TileLayer attribution={ATTRIBUTION} url={TILE_URL} />
          <AttributionControl position="bottomright" prefix='<a href="https://leafletjs.com">Leaflet</a>' />
          <ScaleControl position="bottomleft" imperial={false} maxWidth={96} />
          {reports?.map((r) => {
            const h = byId.get(r.hotspot_id)
            if (!h) return null
            return (
              <Marker
                key={`report-${r.hotspot_id}`}
                position={[h.lat, h.lon]}
                icon={reportIcon}
                title={`${h.name_en}: ${r.label}`}
                keyboard={false}
                zIndexOffset={-500}
              >
                <Tooltip direction="top">{r.label}</Tooltip>
              </Marker>
            )
          })}
          {hotspots.map((h) => {
            const level = scores.get(h.hotspot_id)?.level ?? 'LOW'
            const pumps = pumpsById?.get(h.hotspot_id) ?? 0
            const selected = selectedId === h.hotspot_id
            return (
              <Marker
                key={h.hotspot_id}
                position={[h.lat, h.lon]}
                icon={iconFor(level, selected, pumps)}
                title={`${h.name_en}: ${level}`}
                zIndexOffset={selected ? 1000 : 0}
                eventHandlers={{ click: () => onSelect?.(h.hotspot_id) }}
              >
                <Tooltip direction="top">
                  {h.name_en}
                  <span className="wl-tip-level">{level}</span>
                  {pumps > 0 && (
                    <span className="wl-tip-pumps wl-num">
                      {pumps} pump{pumps > 1 ? 's' : ''}
                    </span>
                  )}
                </Tooltip>
              </Marker>
            )
          })}
        </MapContainer>
        <MapNeatline map={map} />
      </div>
    </div>
  )
}
