import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()

/**
 * Same three-theme structure as the ECG app, in the IIHMR Bangalore brand kit
 * (iihmrbangalore.edu.in): navy #091650, periwinkle accent #6074E6, page grey
 * #F5F5F5, muted text #626262. Poppins and PT Sans are set in index.css.
 */
export const THEMES = {
  light: {
    key: 'light',
    pageBg: '#f5f5f5',
    sidebarBg: '#ffffff',
    sidebarBorder: '#e4e6f0',
    cardBg: '#ffffff',
    cardBorder: '#e4e6f0',
    cardShadow: '0 1px 3px rgba(9,22,80,0.07)',
    textPrimary: '#091650',
    textSecondary: '#3b4466',
    textMuted: '#626262',
    inputBg: '#fafafa',
    inputBorder: '#8790ad',
    inputText: '#091650',
    navActive: '#e8ecfb',
    navActiveTxt: '#091650',
    navHover: '#f3f4fa',
    navTxt: '#4a5273',
    accent: '#091650',
    accentHover: '#16257a',
    accentText: '#ffffff',
    divider: '#edeef5',
    badgeBg: '#e8ecfb',
    badgeTxt: '#091650',
    badgeBorder: '#c3cbf3',
    statVal: '#6074e6',
    tableHdr: '#fafafa',
    tableRow: '#ffffff',
    tableRowHov: '#f7f8fd',
    tableDiv: '#edeef5',
    modalBack: 'rgba(9,22,80,0.4)',
    headingLine: '#e4e6f0',
  },
  dark: {
    key: 'dark',
    pageBg: '#050b2b',
    sidebarBg: '#070f38',
    sidebarBorder: '#18235c',
    cardBg: '#0d1646',
    cardBorder: '#212e72',
    cardShadow: '0 1px 3px rgba(0,0,0,0.3)',
    textPrimary: '#eef0fb',
    textSecondary: '#c0c6e6',
    textMuted: '#9aa3d0',
    inputBg: '#070f38',
    inputBorder: '#4a58a0',
    inputText: '#eef0fb',
    navActive: '#1a2670',
    navActiveTxt: '#c5cfff',
    navHover: '#0d1646',
    navTxt: '#9aa3d0',
    accent: '#8a9cf5',
    accentHover: '#aab8ff',
    accentText: '#050b2b',
    divider: '#18235c',
    badgeBg: '#1a2670',
    badgeTxt: '#c5cfff',
    badgeBorder: '#33449a',
    statVal: '#8a9cf5',
    tableHdr: '#0d1646',
    tableRow: '#0d1646',
    tableRowHov: '#142060',
    tableDiv: '#212e72',
    modalBack: 'rgba(0,0,0,0.7)',
    headingLine: '#212e72',
  },
  neon: {
    key: 'neon',
    pageBg: '#02041a',
    sidebarBg: '#02041a',
    sidebarBorder: '#141f66',
    cardBg: '#050a30',
    cardBorder: '#141f66',
    cardShadow: '0 0 20px rgba(96,116,230,0.08)',
    textPrimary: '#ffffff',
    textSecondary: '#c9d0f5',
    textMuted: '#9ba6e0',
    inputBg: '#02041a',
    inputBorder: '#4a5bc8',
    inputText: '#ffffff',
    navActive: '#0f1a5e',
    navActiveTxt: '#a9b8ff',
    navHover: '#050a30',
    navTxt: '#9ba6e0',
    accent: '#7f93ff',
    accentHover: '#a9b8ff',
    accentText: '#02041a',
    divider: '#141f66',
    badgeBg: '#0f1a5e',
    badgeTxt: '#a9b8ff',
    badgeBorder: '#7f93ff33',
    statVal: '#7f93ff',
    tableHdr: '#050a30',
    tableRow: '#050a30',
    tableRowHov: '#0a1245',
    tableDiv: '#141f66',
    modalBack: 'rgba(0,0,0,0.85)',
    headingLine: '#141f66',
  },
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('prayaas-theme') || 'light'
    return THEMES[saved] || THEMES.light
  })

  const applyTheme = (key) => {
    const next = THEMES[key] || THEMES.light
    setTheme(next)
    localStorage.setItem('prayaas-theme', key)
  }

  useEffect(() => {
    let styleEl = document.getElementById('prayaas-theme-style')
    if (!styleEl) {
      styleEl = document.createElement('style')
      styleEl.id = 'prayaas-theme-style'
      document.head.appendChild(styleEl)
    }
    styleEl.textContent = `
      body { background: ${theme.pageBg}; color: ${theme.textPrimary}; }
      :root {
        --page-bg: ${theme.pageBg};
        --sidebar-bg: ${theme.sidebarBg};
        --card-bg: ${theme.cardBg};
        --card-border: ${theme.cardBorder};
        --text-primary: ${theme.textPrimary};
        --text-muted: ${theme.textMuted};
        --accent: ${theme.accent};
        --input-bg: ${theme.inputBg};
        --input-border: ${theme.inputBorder};
        --divider: ${theme.divider};
      }
    `
  }, [theme])

  return <ThemeContext.Provider value={{ theme, applyTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}
