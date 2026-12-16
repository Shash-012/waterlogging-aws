import type { Hotspot, SnapshotHotspot } from '../types/contract'
import { relativePeak } from '../lib/format'
import { LevelChip } from './LevelChip'
import { markerSvg } from './levels'
import { score3 } from './num'
import { SectionHead } from './SectionHead'

export type Lang = 'en' | 'hi'

export interface Row {
  hotspot: Hotspot
  score: SnapshotHotspot
}

interface Props {
  rows: Row[]
  asOf: string
  lang: Lang
  selectedId: string | null
  onSelect: (id: string) => void
  pumpsById?: Map<string, number>
}

// 03 RANKING: a ledger. One shared grid for the heading row and every row button,
// so the columns line up like a printed table.
export function HotspotList({ rows, asOf, lang, selectedId, onSelect, pumpsById }: Props) {
  const severe = rows.filter((r) => r.score.level === 'HIGH' || r.score.level === 'CRITICAL').length
  return (
    <section className="wl-ledger" aria-labelledby="wl-rank-title">
      <SectionHead
        num="03"
        title="Ranking"
        id="wl-rank-title"
        aside={severe ? `${severe} at HIGH or above` : 'No spots at HIGH or above'}
      />
      <div className="wl-ledger-cols wl-ledger-grid" aria-hidden="true">
        <span className="wl-c-rank">#</span>
        <span className="wl-c-shape" />
        <span className="wl-c-name">Name</span>
        <span className="wl-c-level">Level</span>
        <span className="wl-c-risk">Risk</span>
        <span className="wl-c-peak">Peak</span>
        <span className="wl-c-pumps">Pumps</span>
      </div>
      <ol className="wl-ledger-list" aria-label="Hotspots ranked by risk">
        {rows.map(({ hotspot, score }) => {
          const pumps = pumpsById?.get(hotspot.hotspot_id) ?? 0
          const name = lang === 'hi' ? hotspot.name_hi : hotspot.name_en
          const lv = score.level.toLowerCase()
          return (
            <li key={hotspot.hotspot_id}>
              <button
                type="button"
                className={`wl-ledger-row wl-ledger-grid wl-ledger-${lv}`}
                aria-pressed={selectedId === hotspot.hotspot_id}
                onClick={() => onSelect(hotspot.hotspot_id)}
              >
                <span className="wl-c-rank wl-num">{score.rank}</span>
                <span
                  className="wl-c-shape"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: markerSvg(score.level, 14) }}
                />
                <span className="wl-c-name" lang={lang} title={name}>
                  {name}
                </span>
                <span className="wl-c-level">
                  <LevelChip level={score.level} shape={false} />
                </span>
                <span className="wl-c-risk wl-num">
                  <span className="wl-ledger-k">risk </span>
                  {score3(score.risk)}
                </span>
                <span className="wl-c-peak wl-num">
                  <span className="wl-ledger-k">peak </span>
                  {score.peak_at ? (
                    relativePeak(score.peak_at, asOf)
                  ) : (
                    <>
                      <span aria-hidden="true">–</span>
                      <span className="wl-vis-hidden">no rain forecast</span>
                    </>
                  )}
                </span>
                <span className={pumps ? 'wl-c-pumps wl-num' : 'wl-c-pumps wl-num wl-ledger-nopump'}>
                  {pumps ? (
                    <>
                      <span className="wl-ledger-k">pumps </span>
                      {pumps}
                    </>
                  ) : (
                    <span aria-hidden="true">–</span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
