import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'wl-theme'
const query = () =>
  typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null

function stored(): Theme | null {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

// Paper (light) or control room (dark): the toggle's choice, else the system setting.
// `forced` (?present=1) always wins and is never stored.
export function useTheme(forced?: Theme) {
  const [chosen, setChosen] = useState<Theme | null>(stored)
  const [system, setSystem] = useState<Theme>(() => (query()?.matches ? 'dark' : 'light'))

  useEffect(() => {
    const q = query()
    if (!q) return
    const on = (e: MediaQueryListEvent) => setSystem(e.matches ? 'dark' : 'light')
    q.addEventListener?.('change', on)
    return () => q.removeEventListener?.('change', on)
  }, [])

  const theme: Theme = forced ?? chosen ?? system

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setChosen(next)
    try {
      window.localStorage.setItem(KEY, next)
    } catch {
      // Storage blocked: the choice lasts until reload.
    }
  }, [theme])

  return { theme, toggle }
}
