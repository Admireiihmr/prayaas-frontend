import { createContext, useContext, useLayoutEffect, useState } from 'react'

const ThemeContext = createContext()

/** The colours for each key are defined in styles/index.css. */
export const THEME_KEYS = ['light', 'dark', 'neon']

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('prayaas-theme')
    return THEME_KEYS.includes(saved) ? saved : 'light'
  })

  const applyTheme = (key) => {
    const next = THEME_KEYS.includes(key) ? key : 'light'
    setTheme(next)
    localStorage.setItem('prayaas-theme', next)
  }

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return <ThemeContext.Provider value={{ theme, applyTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}
