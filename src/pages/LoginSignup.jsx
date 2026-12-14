import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import logoMark from '@/assets/logo-mark.png'
import mouth from '@/assets/mouth.svg'
import { useLanguage } from '@/context/LanguageContext'
import { useUser } from '@/context/UserContext'
import { api } from '@/services/apiClient'

const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

function PasswordField({ id, label, value, onChange, autoComplete, hint }) {
  const [shown, setShown] = useState(false)

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          className="input"
          type={shown ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-describedby={hint ? `${id}-hint` : undefined}
          required
        />
        <button
          type="button"
          className="icon-btn"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? 'Hide password' : 'Show password'}
        >
          {shown ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
    </div>
  )
}

export default function LoginSignup() {
  const navigate = useNavigate()
  const { setUser } = useUser()
  const { t } = useLanguage()

  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!isLogin && !PASSWORD_RULE.test(password)) {
      setErrorMessage(t('auth_pw_hint'))
      return
    }

    if (!isLogin && password !== confirmPassword) {
      setErrorMessage(t('auth_pw_mismatch'))
      return
    }

    setIsLoading(true)
    try {
      if (isLogin) {
        const data = await api.login(email, password)
        localStorage.setItem('token', data.token)
        setUser(data.user)
        navigate('/dashboard', { replace: true })
      } else {
        await api.signup(fullName, email, password)
        setIsLogin(true)
        setSuccessMessage(t('auth_created'))
        setPassword('')
        setConfirmPassword('')
      }
    } catch (err) {
      setErrorMessage(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const switchMode = (toLogin) => {
    setIsLogin(toLogin)
    setErrorMessage('')
    setSuccessMessage('')
    setPassword('')
    setConfirmPassword('')
  }

  return (
    <div className="auth">
      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-identity">
            <img
              src="/cropped-cropped-IIHMR-Logo-03.png"
              alt="IIHMR Bangalore — Institute of Health Management Research"
              className="inst-logo"
            />
            <div className="brand">
              <img src={logoMark} alt="" />
              <span>{t('app_name')}</span>
            </div>
          </div>

          <header>
            <h1>{isLogin ? t('auth_welcome') : t('auth_create')}</h1>
            <p className="muted">{isLogin ? t('auth_welcome_sub') : t('auth_create_sub')}</p>
          </header>

          {errorMessage && (
            <div role="alert" className="notice notice-error">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div role="status" className="notice notice-success">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="field">
                <label htmlFor="fullName">{t('auth_full_name')}</label>
                <input id="fullName" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required />
              </div>
            )}

            <div className="field">
              <label htmlFor="email">{t('auth_email')}</label>
              <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </div>

            <PasswordField
              key={isLogin ? 'current' : 'new'}
              id="password"
              label={t('auth_password')}
              value={password}
              onChange={setPassword}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              hint={isLogin ? undefined : t('auth_pw_hint')}
            />

            {!isLogin && (
              <PasswordField
                id="confirmPassword"
                label={t('auth_confirm_password')}
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
              />
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
              {isLoading ? t('auth_processing') : isLogin ? t('auth_signin') : t('auth_signup')}
            </button>
          </form>

          <p className="auth-switch">
            <span className="muted">{isLogin ? t('auth_no_account') : t('auth_have_account')}</span>{' '}
            <button type="button" className="link-btn" onClick={() => switchMode(!isLogin)}>
              {isLogin ? t('auth_create_free') : t('auth_signin_instead')}
            </button>
          </p>
        </div>
      </main>

      {/* After the form in the page, so phones and keyboards reach sign-in first. */}
      <aside className="auth-art">
        <p className="auth-headline">{t('auth_hero')}</p>
        <p className="auth-sub">{t('auth_hero_sub')}</p>
        <img src={mouth} alt="" className="auth-mouth" />
        <p className="auth-disclaimer">{t('screen_disclaimer')}</p>
      </aside>
    </div>
  )
}
