import type { SnapshotHotspot } from '../types/contract'

export type Level = SnapshotHotspot['level']

// Contract: LOW grey, WATCH amber, HIGH orange, CRITICAL red, each with its own shape
// so colour is never the only signal. The colours are tokens in styles/tokens.css
// (--lv-*), applied through the .wl-shape-* classes in styles/base.css.
export const LEVEL_STYLE: Record<Level, { shape: 'circle' | 'triangle' | 'square' | 'diamond' }> = {
  LOW: { shape: 'circle' },
  WATCH: { shape: 'triangle' },
  HIGH: { shape: 'square' },
  CRITICAL: { shape: 'diamond' },
}

// The level shape as an SVG string, with a hard 1.5px outline. Used by the map
// markers (inside Leaflet divIcons) and the chips.
export function markerSvg(level: Level, size = 22): string {
  const { shape } = LEVEL_STYLE[level]
  const s = size
  const m = 1.5 // keep the outline inside the box
  const body = {
    circle: `<circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - m - 1}"/>`,
    triangle: `<polygon points="${s / 2},${m} ${s - m},${s - m} ${m},${s - m}"/>`,
    square: `<rect x="${m + 1.5}" y="${m + 1.5}" width="${s - 2 * m - 3}" height="${s - 2 * m - 3}"/>`,
    diamond: `<polygon points="${s / 2},${m} ${s - m},${s / 2} ${s / 2},${s - m} ${m},${s / 2}"/>`,
  }[shape]
  return `<svg xmlns="http://www.w3.org/2000/svg" class="wl-shape wl-shape-${level.toLowerCase()}" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true">${body}</svg>`
}
