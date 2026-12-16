import type { Snapshot } from '../types/contract'
import { addHours, formatIstTime } from '../lib/format'
import { score3 } from './num'

type Status = Snapshot['city']['status']

const STATUS_LABEL: Record<Status, string> = {
  STANDBY: 'Standby',
  RAIN_WATCH: 'Rain watch',
  ALERT: 'Alert',
  SEVERE: 'Severe',
}

interface Props {
  snapshot: Snapshot
  // Live snapshots refresh hourly; fixtures and replay frames don't.
  refreshes: boolean
}

// 01 CITY: the status band. STANDBY is a bare rule; RAIN WATCH, ALERT and SEVERE fill
// the field with rain hatching that gets denser as the status rises (band.css). The
// word and the readouts sit on knockouts so they stay legible over the hatching.
export function CityBanner({ snapshot, refreshes }: Props) {
  const { status, rain_trigger_max, spots_raining } = snapshot.city
  return (
    <section className={`wl-band wl-band-${status.toLowerCase()}`} aria-labelledby="wl-city-title">
      <h2 id="wl-city-title" className="wl-band-head wl-sec-title">
        <span className="wl-sec-num wl-num" aria-hidden="true">
          01
        </span>
        City
      </h2>
      <div className="wl-band-field">
        <p className="wl-band-ko wl-band-status">
          <strong data-testid="city-status">{STATUS_LABEL[status]}</strong>
        </p>
        <dl className="wl-band-ko wl-band-facts">
          <div>
            <dt className="wl-label">Highest rain trigger</dt>
            <dd className="wl-num">{score3(rain_trigger_max)}</dd>
          </div>
          <div>
            <dt className="wl-label">Spots with any rain forecast</dt>
            <dd className="wl-num">{spots_raining}</dd>
          </div>
          {refreshes && (
            <div>
              <dt className="wl-label">Next update</dt>
              <dd className="wl-num">about {formatIstTime(addHours(snapshot.as_of, 1))}</dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  )
}
