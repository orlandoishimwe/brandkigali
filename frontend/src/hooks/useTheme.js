import { useEffect, useState } from 'react'

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const icon = document.getElementById('favicon')
    if (icon) icon.href = `/favicon-${theme}.svg`
  }, [theme])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('theme', next) } catch { /* storage blocked */ }
    setTheme(next)
  }

  return { dark: theme === 'dark', toggle }
}
