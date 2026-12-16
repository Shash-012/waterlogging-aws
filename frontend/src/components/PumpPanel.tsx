import type { PumpPlan } from '../types/contract'
import { LevelChip } from './LevelChip'
import { markerSvg } from './levels'
import { langOf } from './num'
import { SectionHead } from './SectionHead'

export const MAX_PUMPS = 50

interface Props {
  count: number
  onCount: (n: number) => void
  plan: PumpPlan | null
  nameOf: (id: string) => string
  note?: string
}

const plural = (n: number, word: string) => `${word}${n === 1 ? '' : 's'}`

// 04 PUMPS: how many pumps there are, then the plan as a strip board, one strip per spot.
export function PumpPanel({ count, onCount, plan, nameOf, note }: Props) {
  const assigned = plan?.assignments.reduce((n, a) => n + a.pumps, 0) ?? 0
  const idle =
    plan != null && plan.assignments.length === 0 && plan.unassigned.length === 0 && plan.pumps_available > 0
  return (
    <section className="wl-pumps" aria-labelledby="wl-pumps-title">
      <SectionHead num="04" title="Pumps" id="wl-pumps-title" aside={note ? <span>{note}</span> : undefined} />

      <div className="wl-pumps-head">
        <label className="wl-pumps-input">
          <span className="wl-label">Pumps available</span>
          <input
            type="number"
            min={0}
            max={MAX_PUMPS}
            step={1}
            value={count}
            onChange={(e) => {
              const n = Math.round(Number(e.target.value))
              if (Number.isFinite(n)) onCount(Math.min(MAX_PUMPS, Math.max(0, n)))
            }}
          />
        </label>
        {plan && (
          <p className="wl-pumps-status wl-num" role="status">
            {idle
              ? `No spots at HIGH or above. ${plan.pumps_available} ${plural(plan.pumps_available, 'pump')} idle.`
              : `${assigned} of ${plan.pumps_available} ${plural(plan.pumps_available, 'pump')} assigned to ${plan.assignments.length} ${plural(plan.assignments.length, 'spot')}.`}
          </p>
        )}
      </div>

      {plan && plan.assignments.length > 0 && (
        <ol className="wl-strips" aria-label="Pump assignments">
          {plan.assignments.map((a) => {
            const name = nameOf(a.hotspot_id)
            return (
              <li key={a.hotspot_id} className={`wl-strip wl-strip-${a.level.toLowerCase()}`}>
                <span className="wl-strip-n wl-num">
                  {a.pumps}
                  <span className="wl-vis-hidden"> {plural(a.pumps, 'pump')}</span>
                </span>
                {/* A dispatch line, "2 → ◆ Zakhira underpass". The arrow shares a text run with
                    the name, so the name stays unique on the page (the ledger owns it). */}
                <span className="wl-strip-to" lang={langOf(name)}>
                  →
                  <span
                    className="wl-strip-shape"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: markerSvg(a.level, 12) }}
                  />
                  {name}
                </span>
                <LevelChip level={a.level} shape={false} />
              </li>
            )
          })}
        </ol>
      )}

      {plan && plan.unassigned.length > 0 && (
        <div className="wl-pumps-warn" role="alert">
          <strong className="wl-pumps-warn-head">
            {plan.unassigned.length} HIGH-or-above {plural(plan.unassigned.length, 'spot')} without a pump:
          </strong>
          <ul className="wl-strips wl-strips-unassigned">
            {plan.unassigned.map((u) => {
              const name = nameOf(u.hotspot_id)
              return (
                <li key={u.hotspot_id} className={`wl-strip wl-strip-${u.level.toLowerCase()}`}>
                  <span className="wl-strip-n wl-num" aria-hidden="true">
                    0
                  </span>
                  <span className="wl-strip-name" lang={langOf(name)}>
                    <span
                      className="wl-strip-shape wl-strip-shape-first"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: markerSvg(u.level, 12) }}
                    />
                    {name}
                  </span>
                  <LevelChip level={u.level} shape={false} />
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
