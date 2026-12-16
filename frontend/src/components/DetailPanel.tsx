import type { ReactNode } from 'react'
import type { Hotspot, SnapshotHotspot } from '../types/contract'
import { formatIstTime, relativePeak } from '../lib/format'
import { Gauge } from './Gauge'
import type { Lang } from './HotspotList'
import { LevelChip } from './LevelChip'
import { score3 } from './num'
import { SectionHead } from './SectionHead'

export type AlertState =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; duplicate: boolean; text: string }
  | { kind: 'error'; message: string }

interface Props {
  hotspot: Hotspot
  score: SnapshotHotspot
  asOf: string
  lang: Lang
  onClose: () => void
  onSendAlert: () => void
  alert: AlertState
}

function Term({ value, label }: { value: ReactNode; label: string }) {
  return (
    <span className="wl-term">
      <span className="wl-term-v">{value}</span>
      <span className="wl-term-k wl-label">{label}</span>
    </span>
  )
}

const Op = ({ children }: { children: string }) => <span className="wl-op wl-num">{children}</span>

// 05 DETAIL: one hotspot, its worked risk sum, the factor gauges, advice and the alert.
export function DetailPanel({ hotspot, score, asOf, lang, onClose, onSendAlert, alert }: Props) {
  const canAlert = score.level === 'HIGH' || score.level === 'CRITICAL'
  const hi = lang === 'hi'
  return (
    <section className="wl-detail" aria-labelledby="wl-detail-title">
      <SectionHead
        num="05"
        title="Detail"
        as="div"
        aside={
          <button type="button" className="wl-link wl-detail-close" onClick={onClose}>
            Close
          </button>
        }
      />

      <div className="wl-detail-id">
        <h2 id="wl-detail-title" className="wl-detail-name" lang={lang}>
          {hi ? hotspot.name_hi : hotspot.name_en}
        </h2>
        <p className="wl-detail-ref">
          <span className="wl-num">{hotspot.hotspot_id}</span>
          <span className="wl-label">{hotspot.site_type}</span>
          {hotspot.ward && <span className="wl-label">{hotspot.ward}</span>}
        </p>
      </div>

      <dl className="wl-detail-fields">
        <div className="wl-field">
          <dt className="wl-label">Level</dt>
          <dd>
            <LevelChip level={score.level} />
          </dd>
        </div>
        <div className="wl-field">
          <dt className="wl-label">Rank</dt>
          <dd className="wl-num">{score.rank}</dd>
        </div>
        <div className="wl-field">
          <dt className="wl-label">Risk</dt>
          <dd className="wl-num">{score3(score.risk)}</dd>
        </div>
        <div className="wl-field wl-field-wide">
          <dt className="wl-label">Peak</dt>
          <dd className="wl-num">
            {score.peak_at ? (
              <>
                {formatIstTime(score.peak_at)}
                <span className="wl-field-sub"> · {relativePeak(score.peak_at, asOf)}</span>
              </>
            ) : (
              'none forecast'
            )}
          </dd>
        </div>
      </dl>

      <div className="wl-detail-block">
        <h3 className="wl-label wl-detail-sub">Why this level</h3>
        <p className="wl-formula">
          <Term value={<span className="wl-num">{score3(score.rain_trigger)}</span>} label="Rain trigger" />
          <Op>×</Op>
          <Term value={<span className="wl-num">{score3(score.susceptibility)}</span>} label="Susceptibility" />
          <Op>=</Op>
          <Term value={<span className="wl-num">{score3(score.risk)}</span>} label="Risk" />
          <Op>→</Op>
          <Term value={<LevelChip level={score.level} size="lg" />} label="Level" />
        </p>

        <div className="wl-gauges">
          <Gauge
            label="Rain trigger"
            value={score.rain_trigger}
            refs
            detail={`${score.intensity_mm_h} mm/h forecast peak · ${score.rain_24h_mm} mm in last 24 h · effective ${score.effective_intensity_mm_h} mm/h`}
          />
          <Gauge
            label="Susceptibility"
            value={score.susceptibility}
            detail="from flood history, low-lying ground and catchment"
          />
          <div className="wl-gauges-sub">
            <Gauge
              sub
              label="Flood history"
              value={hotspot.factors.history}
              detail={`${hotspot.flood_seasons} of the last monsoon seasons with reports`}
            />
            <Gauge
              sub
              label="Low-lying"
              value={hotspot.factors.low_lying}
              detail={`${hotspot.relative_depth_m} m below its surroundings`}
            />
            <Gauge
              sub
              label="Catchment"
              value={hotspot.factors.catchment}
              detail={`${hotspot.catchment_km2} km² drains here`}
            />
          </div>
        </div>
      </div>

      <div className="wl-detail-block wl-detail-advice">
        <div>
          <h3 className="wl-label wl-detail-sub" lang={lang}>
            {hi ? 'बचें' : 'Avoid'}
          </h3>
          <p lang={lang}>{hi ? hotspot.avoid_hi : hotspot.avoid_en}</p>
        </div>
        <div>
          <h3 className="wl-label wl-detail-sub" lang={lang}>
            {hi ? 'वैकल्पिक मार्ग' : 'Diversion'}
          </h3>
          <p lang={lang}>{hi ? hotspot.diversion_hi : hotspot.diversion_en}</p>
        </div>
      </div>

      <div className="wl-detail-block wl-alert">
        <div className="wl-alert-row">
          <button
            type="button"
            className="wl-primary"
            disabled={!canAlert || alert.kind === 'sending'}
            onClick={onSendAlert}
          >
            {alert.kind === 'sending' ? 'Sending…' : 'Send alert'}
          </button>
          {!canAlert && <p className="wl-hint">Alerts can be sent at HIGH or CRITICAL.</p>}
        </div>
        {alert.kind === 'sent' && (
          <p role="status" className="wl-alert-sent" lang={lang}>
            {alert.duplicate ? 'Already sent in the last 30 minutes: ' : 'Sent: '}
            {alert.text}
          </p>
        )}
        {alert.kind === 'error' && (
          <p role="alert" className="wl-error">
            Could not send: {alert.message}
          </p>
        )}
      </div>

      <p className="wl-detail-block wl-sources">
        <span className="wl-label">Sources</span>
        {hotspot.sources.map((s, i) => (
          <a key={s} className="wl-num" href={s} target="_blank" rel="noreferrer">
            [{i + 1}]
          </a>
        ))}
      </p>
    </section>
  )
}
