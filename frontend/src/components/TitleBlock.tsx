import type { ReactNode } from 'react'
import type { Theme } from './theme'

// Title block of the sheet, like the one on a survey sheet: fields divided by
// hairline rules, each a small-caps label over its value.

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className ? `wl-tb-field ${className}` : 'wl-tb-field'}>
      <span className="wl-label">{label}</span>
      <span className="wl-tb-value">{children}</span>
    </div>
  )
}

interface Props {
  // Fields after the fixed ones (data mode, as of, controls, user).
  children?: ReactNode
}

export function TitleBlock({ children }: Props) {
  return (
    <header className="wl-title">
      <div className="wl-tb-field wl-tb-name">
        <span className="wl-label">Early warning system</span>
        <h1>Delhi Waterlogging Early Warning</h1>
      </div>
      <Field label="Area">DELHI · NCT</Field>
      <Field label="Map centre">
        <span className="wl-num">28.62°N 77.20°E</span>
      </Field>
      {children}
    </header>
  )
}

export function ThemeSwitch({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <div className="wl-tb-field">
      <span className="wl-label" id="wl-theme-label">
        Sheet
      </span>
      <span className="wl-tb-value wl-seg" role="group" aria-labelledby="wl-theme-label">
        <button type="button" aria-pressed={theme === 'light'} onClick={theme === 'light' ? undefined : onToggle}>
          Paper
        </button>
        <button type="button" aria-pressed={theme === 'dark'} onClick={theme === 'dark' ? undefined : onToggle}>
          Control room
        </button>
      </span>
    </div>
  )
}
