import { markerSvg, type Level } from './levels'

interface Props {
  level: Level
  // The ledger and the pump strips carry the shape in their own column, so the chip can drop it.
  shape?: boolean
  size?: 'sm' | 'lg'
}

// Level chip: square, 1px rule in the level colour, uppercase label face. CRITICAL is filled.
export function LevelChip({ level, shape = true, size = 'sm' }: Props) {
  const cls = `wl-chip wl-chip-${level.toLowerCase()}${size === 'lg' ? ' wl-chip-lg' : ''}`
  return (
    <span className={cls}>
      {shape && (
        <span
          className="wl-chip-icon"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: markerSvg(level, size === 'lg' ? 14 : 10) }}
        />
      )}
      {level}
    </span>
  )
}
