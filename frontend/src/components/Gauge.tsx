import { score3 } from './num'

interface Props {
  label: string
  value: number
  detail?: string
  // Rain trigger: I0 and I1 reference marks at the two ends of the scale.
  refs?: boolean
  sub?: boolean
}

const TICKS = Array.from({ length: 11 }, (_, i) => i)

// Staff-gauge bar: a straight track, ticks every 0.1 (long ones at 0, 0.5 and 1),
// a hard-edged ink fill, and the reading in mono on the right.
export function Gauge({ label, value, detail, refs, sub }: Props) {
  const pct = Math.min(1, Math.max(0, value)) * 100
  const cls = ['wl-gauge', refs && 'wl-gauge-refs', sub && 'wl-gauge-sub'].filter(Boolean).join(' ')
  return (
    <div className={cls}>
      <div className="wl-gauge-name wl-label">{label}</div>
      <div className="wl-gauge-body">
        <div className="wl-gauge-scale">
          {refs && (
            <div className="wl-gauge-refmarks wl-num" aria-hidden="true">
              <span className="wl-gauge-ref wl-gauge-ref-0">I0</span>
              <span className="wl-gauge-ref wl-gauge-ref-1">I1</span>
            </div>
          )}
          <div
            className="wl-gauge-track"
            role="meter"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={value}
            aria-valuetext={score3(value)}
          >
            <div className="wl-gauge-fill" style={{ width: `${pct}%` }} />
          </div>
          <svg className="wl-gauge-ticks" aria-hidden="true" width="100%" height="8">
            {TICKS.map((i) => {
              const x = `${i * 10}%`
              return (
                <line
                  key={i}
                  className={i % 5 === 0 ? 'wl-tick wl-tick-major' : 'wl-tick'}
                  x1={x}
                  x2={x}
                  y1={0}
                  y2={i % 5 === 0 ? 8 : 4}
                />
              )
            })}
          </svg>
          <div className="wl-gauge-nums wl-num" aria-hidden="true">
            <span>0</span>
            <span>0.5</span>
            <span>1</span>
          </div>
        </div>
        <span className="wl-gauge-val wl-num" aria-hidden="true">
          {score3(value)}
        </span>
      </div>
      {detail && <p className="wl-gauge-detail wl-num">{detail}</p>}
    </div>
  )
}
