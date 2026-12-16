import { useEffect, useRef, useState, type ReactNode } from 'react'
import { formatIstTime } from '../lib/format'

// Hyetograph behind the replay scrubber, drawn like a rain-gauge chart: one bar per
// hourly frame (the highest rain trigger across spots, 0 to 1), ticks under the axis
// at each first news report, and the hour shown as an accent cursor.
//
// Alignment: the range input (children) is inset by half a bar minus half its thumb
// (see .wl-hy-input in replay.css), so the thumb centre for value i sits at
// (i + 0.5) × width / n, which is the centre of bar i.

export interface HyetoBar {
  as_of: string
  value: number
}

interface Props {
  bars: HyetoBar[]
  index: number
  // First news report times (UTC ISO); placed by time between the first and last frame.
  reports: string[]
  children: ReactNode
}

// Geometry in px (the SVG is drawn 1:1 once its width is measured).
const TOP = 6
const PLOT = 72
const BASE = TOP + PLOT
const TICK_TOP = BASE - 5
const TICK_BOTTOM = BASE + 13
const NEEDLE_BOTTOM = 98
export const HY_HEIGHT = 108
const FALLBACK_W = 720

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.clientWidth)
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

export function Hyetograph({ bars, index, reports, children }: Props) {
  const [ref, measured] = useWidth<HTMLDivElement>()
  const w = measured || FALLBACK_W
  const n = bars.length
  const step = w / n
  const gap = step >= 8 ? 2 : 1
  const y = (v: number) => BASE - Math.max(0, Math.min(1, v)) * PLOT

  const t0 = n ? Date.parse(bars[0].as_of) : 0
  const tN = n ? Date.parse(bars[n - 1].as_of) : 0
  const now = n ? Date.parse(bars[Math.min(index, n - 1)].as_of) : 0
  const ticks = reports
    .map((iso) => Date.parse(iso))
    .filter((t) => tN > t0 && t >= t0 && t <= tN)
    .map((t) => ({ x: ((t - t0) / (tN - t0)) * (n - 1) * step + step / 2, passed: t <= now }))
  const cursor = (index + 0.5) * step

  return (
    <div className="wl-hy" style={{ ['--hy-n' as string]: n, ['--hy-h' as string]: `${HY_HEIGHT}px` }}>
      <div className="wl-hy-axis" aria-hidden="true">
        <span className="wl-num" style={{ top: y(1) }}>
          1.0
        </span>
        <span className="wl-num" style={{ top: y(0.5) }}>
          0.5
        </span>
        <span className="wl-num" style={{ top: BASE }}>
          0
        </span>
      </div>
      <div className="wl-hy-plot" ref={ref}>
        <svg
          className="wl-hy-svg"
          aria-hidden="true"
          focusable="false"
          width="100%"
          height={HY_HEIGHT}
          viewBox={`0 0 ${w} ${HY_HEIGHT}`}
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
        >
          <line className="wl-hy-ref" x1={0} x2={w} y1={y(1)} y2={y(1)} />
          <line className="wl-hy-ref wl-hy-ref-half" x1={0} x2={w} y1={y(0.5)} y2={y(0.5)} />
          {bars.map((b, i) =>
            b.value > 0 ? (
              <rect
                key={b.as_of}
                className={i <= index ? 'wl-hy-bar wl-hy-bar-past' : 'wl-hy-bar'}
                x={i * step + gap / 2}
                width={Math.max(1, step - gap)}
                y={y(b.value)}
                height={BASE - y(b.value)}
              />
            ) : null,
          )}
          {bars.map((b, i) => (
            <line key={b.as_of} className="wl-hy-hour" x1={(i + 0.5) * step} x2={(i + 0.5) * step} y1={BASE} y2={BASE + 3} />
          ))}
          <line className="wl-hy-base" x1={0} x2={w} y1={BASE + 0.5} y2={BASE + 0.5} />
          {ticks.map((t, i) => (
            <line
              key={i}
              className={t.passed ? 'wl-hy-report wl-hy-report-passed' : 'wl-hy-report'}
              x1={t.x}
              x2={t.x}
              y1={TICK_TOP}
              y2={TICK_BOTTOM}
            />
          ))}
          <line className="wl-hy-cursor" x1={cursor} x2={cursor} y1={0} y2={NEEDLE_BOTTOM} />
        </svg>
        {children}
      </div>
      {n > 0 && (
        <div className="wl-hy-times wl-num" aria-hidden="true">
          <span>{formatIstTime(bars[0].as_of)}</span>
          <span>{formatIstTime(bars[n - 1].as_of)}</span>
        </div>
      )}
    </div>
  )
}
