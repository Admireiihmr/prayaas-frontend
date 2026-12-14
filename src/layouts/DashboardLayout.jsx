import { Info, LayoutGrid, LogOut, Menu, ScanLine, Settings as SettingsIcon, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'

import logoMark from '@/assets/logo-mark.png'
import Dialog from '@/components/Dialog'
import { useLanguage } from '@/context/LanguageContext'
import { useUser } from '@/context/UserContext'

const NAV = [
  { to: '/dashboard', icon: LayoutGrid, key: 'nav_dashboard' },
  { to: '/screening', icon: ScanLine, key: 'nav_screening' },
  { to: '/settings', icon: SettingsIcon, key: 'nav_settings' },
  { to: '/about', icon: Info, key: 'nav_about' },
]

export default function DashboardLayout() {
  const navigate = useNavigate()
  const { user, logout } = useUser()
  const { t } = useLanguage()

  const [showLogout, setShowLogout] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  if (!user) return <Navigate to="/" replace />

  const name = user.name || user.full_name || ''

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  // The institute's logo always comes first, then the product name.
  const identity = (
    <>
      <div className="institute">
        <img
          src="/cropped-cropped-IIHMR-Logo-03.png"
          alt="IIHMR Bangalore — Institute of Health Management Research"
          className="inst-logo"
        />
      </div>
      <div className="brand">
        <img src={logoMark} alt="" />
        <div>
          {t('app_name')}
          <span className="byline">Powered by IIHMR.AI</span>
        </div>
      </div>
    </>
  )

  return (
    <div className="shell">
      <div className="topbar">
        <button
          type="button"
          className="icon-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        {identity}
      </div>

      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <aside className={menuOpen ? 'sidebar is-open' : 'sidebar'}>
        <div className="sidebar-head">{identity}</div>

        <nav>
          {NAV.map(({ to, icon: Icon, key }) => (
            <NavLink key={to} to={to} className="nav-link" onClick={() => setMenuOpen(false)}>
              <Icon size={18} aria-hidden="true" /> {t(key)}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <span className="powered small muted">Powered by IIHMR.AI</span>
          <div className="account">
            <strong>{name}</strong>
            <span className="small muted">{user.email}</span>
          </div>
          <button
            type="button"
            className="nav-link"
            onClick={() => {
              setMenuOpen(false)
              setShowLogout(true)
            }}
          >
            <LogOut size={18} aria-hidden="true" /> {t('nav_logout')}
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>

      {showLogout && (
        <Dialog title={t('logout_title')} onClose={() => setShowLogout(false)}>
          <p className="muted">{t('logout_msg')}</p>
          <div className="dialog-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowLogout(false)}>
              {t('logout_cancel')}
            </button>
            <button type="button" className="btn btn-danger" onClick={handleLogout}>
              {t('logout_confirm')}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
