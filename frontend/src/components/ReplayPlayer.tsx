import { useEffect, useMemo, useState } from 'react'
import type { Replay, ReplaySummary } from '../types/contract'
import { formatIstDateTime, formatIstTime } from '../lib/format'
import { formatHours, reportCallouts } from '../lib/replay'
import { Hyetograph } from './Hyetograph'
import { SectionHead } from './SectionHead'

// At 1× one hourly frame plays per second.
const FRAME_MS = 1000

interface Props {
  replays: ReplaySummary[]
  eventId: string | null
  onPick: (eventId: string) => void
  replay: Replay | null
  frameIndex: number
  onFrame: (i: number) => void
  nameOf: (id: string) => string
}

export function ReplayPlayer({ replays, eventId, onPick, replay, frameIndex, onFrame, nameOf }: Props) {
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<1 | 4>(1)
  const last = replay ? replay.frames.length - 1 : 0

  useEffect(() => {
    if (!playing || !replay) return
    if (frameIndex >= last) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => onFrame(frameIndex + 1), FRAME_MS / speed)
    return () => clearTimeout(t)
  }, [playing, replay, frameIndex, last, speed, onFrame])

  const callouts = useMemo(() => (replay ? reportCallouts(replay) : []), [replay])
  const bars = useMemo(
    () => (replay ? replay.frames.map((f) => ({ as_of: f.as_of, value: f.city.rain_trigger_max })) : []),
    [replay],
  )
  const reportTimes = useMemo(() => (replay ? replay.ground_truth.map((g) => g.first_report_at) : []), [replay])
  const frame = replay?.frames[frameIndex]
  const visible = frame ? callouts.filter((c) => c.first_report_at <= frame.as_of) : []

  return (
    <section className="wl-replay" aria-labelledby="wl-replay-title">
      <SectionHead
        num="06"
        title="Replay"
        id="wl-replay-title"
        aside={replay ? `${replay.kind} · ${replay.frames.length} h` : undefined}
      />

      <div className="wl-rp-controls">
        <label className="wl-rp-event">
          <span className="wl-label">Event</span>
          <select
            value={eventId ?? ''}
            onChange={(e) => {
              setPlaying(false)
              onPick(e.target.value)
            }}
          >
            {replays.map((r) => (
              <option key={r.event_id} value={r.event_id}>
                {r.title_en} ({r.kind})
              </option>
            ))}
          </select>
        </label>
        {replay && frame && (
          <div className="wl-rp-transport">
            <button
              type="button"
              className="wl-rp-play"
              onClick={() => {
                if (!playing && frameIndex >= last) onFrame(0)
                setPlaying(!playing)
              }}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              className="wl-rp-speed wl-num"
              aria-pressed={speed === 4}
              onClick={() => setSpeed(speed === 1 ? 4 : 1)}
            >
              {speed}×
            </button>
          </div>
        )}
      </div>

      {replay && frame && (
        <>
          <div className="wl-rp-chart">
            <Hyetograph bars={bars} index={frameIndex} reports={reportTimes}>
              <input
                className="wl-hy-input"
                type="range"
                min={0}
                max={last}
                value={frameIndex}
                aria-label="Replay hour"
                aria-valuetext={formatIstDateTime(frame.as_of)}
                onChange={(e) => onFrame(Number(e.target.value))}
              />
            </Hyetograph>
            <div className="wl-rp-under">
              <p className="wl-rp-readout wl-num">
                Hour {frameIndex + 1} of {replay.frames.length} · {formatIstDateTime(frame.as_of)}
              </p>
              <ul className="wl-rp-legend">
                <li>
                  <span className="wl-sw wl-sw-bar" aria-hidden="true" />
                  Bars: highest rain trigger across spots, each hour
                </li>
                <li>
                  <span className="wl-sw wl-sw-tick" aria-hidden="true" />
                  Ticks: first news report of flooding
                </li>
              </ul>
            </div>
          </div>

          <dl className="wl-metrics" aria-label="Replay results">
            <div>
              <dt className="wl-label">Spots reported flooded</dt>
              <dd className="wl-num">{replay.metrics.spots_reported}</dd>
            </div>
            <div>
              <dt className="wl-label">Flagged HIGH before report</dt>
              <dd className="wl-num">{replay.metrics.flagged_before_report}</dd>
            </div>
            <div>
              <dt className="wl-label">Median warning</dt>
              <dd className="wl-num">
                {replay.metrics.median_lead_hours === null ? '—' : formatHours(replay.metrics.median_lead_hours)}
              </dd>
            </div>
            <div>
              <dt className="wl-label">Flags with no report found</dt>
              <dd className="wl-num">{replay.metrics.unconfirmed_flags}</dd>
            </div>
          </dl>

          <div className="wl-rp-reports">
            <div className="wl-rp-reports-head">
              <span className="wl-label">Flood reports so far</span>
              <span className="wl-num">
                {visible.length} of {callouts.length}
              </span>
            </div>
            <p className="wl-rp-caveat">
              Report times are when the first news article was published, so warning times are upper bounds.
            </p>
            {visible.length > 0 ? (
              <ul className="wl-callouts" aria-label="Flood reports so far">
                {visible.map((c) => (
                  <li key={c.hotspot_id}>
                    <span className="wl-co-time wl-num">{formatIstTime(c.first_report_at)}</span>
                    <strong className="wl-co-name">{nameOf(c.hotspot_id)}</strong>
                    <span className={c.lead_hours !== null ? 'wl-co-lead wl-num' : 'wl-co-lead wl-co-miss wl-num'}>
                      {c.lead_hours !== null
                        ? `Flagged HIGH ${formatHours(c.lead_hours)} before the first report`
                        : 'Not flagged HIGH before the first report'}
                    </span>
                    {c.note && <span className="wl-co-note">{c.note}</span>}
                    <a className="wl-co-src" href={c.source_url} target="_blank" rel="noreferrer">
                      source
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="wl-rp-none">No flood report yet by this hour.</p>
            )}
          </div>
        </>
      )}
    </section>
  )
}
