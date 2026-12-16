import L from 'leaflet'
import { MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { Hotspot, SnapshotHotspot } from '../types/contract'
import { markerSvg, type Level } from './levels'
import type { Theme } from './theme'

const DELHI_CENTER: [number, number] = [28.62, 77.2]

const icons = new Map<string, L.DivIcon>()
function iconFor(level: Level, selected: boolean, pumped: boolean): L.DivIcon {
  const key = `${level}|${selected}|${pumped}`
  let icon = icons.get(key)
  if (!icon) {
    const size = selected ? 30 : 22
    const classes = ['wl-marker', `wl-marker-${level.toLowerCase()}`]
    if (selected) classes.push('wl-marker-selected')
    if (pumped) classes.push('wl-marker-pumped')
    icon = L.divIcon({
      html: markerSvg(level, size),
      className: classes.join(' '),
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    })
    icons.set(key, icon)
  }
  return icon
}

// Ground-truth flood report: a dashed blue ring drawn around the hotspot marker.
const REPORT_SIZE = 40
const reportIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="${REPORT_SIZE}" height="${REPORT_SIZE}" aria-hidden="true"><circle cx="${REPORT_SIZE / 2}" cy="${REPORT_SIZE / 2}" r="${REPORT_SIZE / 2 - 3}" fill="none" stroke="#1f5fbf" stroke-width="3" stroke-dasharray="5 4"/></svg>`,
  className: 'wl-report-ring',
  iconSize: [REPORT_SIZE, REPORT_SIZE],
  iconAnchor: [REPORT_SIZE / 2, REPORT_SIZE / 2],
})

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
  const byId = new Map(hotspots.map((h) => [h.hotspot_id, h]))
  return (
    <MapContainer center={DELHI_CENTER} zoom={11} className="wl-map" scrollWheelZoom>
      <TileLayer
        key={theme}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url={`https://{s}.basemaps.cartocdn.com/${theme === 'dark' ? 'dark_all' : 'light_all'}/{z}/{x}/{y}{r}.png`}
        subdomains="abcd"
      />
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
            <Tooltip>{r.label}</Tooltip>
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
            icon={iconFor(level, selected, pumps > 0)}
            title={`${h.name_en}: ${level}`}
            zIndexOffset={selected ? 1000 : 0}
            eventHandlers={{ click: () => onSelect?.(h.hotspot_id) }}
          >
            <Tooltip>
              {h.name_en} · {level}
              {pumps > 0 ? ` · ${pumps} pump${pumps > 1 ? 's' : ''}` : ''}
            </Tooltip>
          </Marker>
        )
      })}
    </MapContainer>
  )
}
