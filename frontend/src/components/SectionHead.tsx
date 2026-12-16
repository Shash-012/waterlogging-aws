import type { ReactNode } from 'react'

interface Props {
  num: string
  title: string
  id?: string
  // Mono readout on the right of the head (counts, notes).
  aside?: ReactNode
  as?: 'h2' | 'h3' | 'div'
}

// Numbered region head, like the panels of a printed sheet: "03 RANKING".
export function SectionHead({ num, title, id, aside, as: Tag = 'h2' }: Props) {
  return (
    <div className="wl-sec-head">
      <Tag id={id} className="wl-sec-title">
        <span className="wl-sec-num wl-num" aria-hidden="true">
          {num}
        </span>
        {title}
      </Tag>
      {aside != null && <div className="wl-sec-aside">{aside}</div>}
    </div>
  )
}
