import { useState } from 'react'

import PageHeader from '@/components/PageHeader'
import { LANGUAGES, useLanguage } from '@/context/LanguageContext'
import { THEME_KEYS, useTheme } from '@/context/ThemeContext'

export default function Settings() {
  const { theme, applyTheme } = useTheme()
  const { language, changeLanguage, t } = useLanguage()

  const [pendingLang, setPendingLang] = useState(language)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    changeLanguage(pendingLang)
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }

  return (
    <div className="page">
      <PageHeader title={t('settings_title')} subtitle={t('settings_sub')} />

      <div className="panel">
        <section className="form-section">
          <div>
            <h2 id="appearance">{t('settings_appear')}</h2>
            <p className="small muted">{t('settings_appear_sub')}</p>
          </div>
          <div className="theme-options" role="radiogroup" aria-labelledby="appearance">
            {THEME_KEYS.map((key) => (
              <label key={key} className="theme-option">
                <span className="swatch" data-theme={key} aria-hidden="true">
                  <span />
                  <span />
                </span>
                <span className="theme-name">
                  <input type="radio" name="theme" checked={theme === key} onChange={() => applyTheme(key)} />
                  {t(`theme_${key}`)}
                </span>
                <span className="small muted">{t(`theme_${key}_desc`)}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="form-section">
          <div>
            <h2 id="language">{t('settings_lang')}</h2>
            <p className="small muted">{t('settings_lang_sub')}</p>
          </div>
          <div className="stack">
            <div className="actions">
              <select className="input language-select" aria-labelledby="language" value={pendingLang} onChange={(e) => setPendingLang(e.target.value)}>
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-primary" onClick={handleSave}>
                {t('settings_save')}
              </button>
            </div>
            <p className="small muted" role="status">
              {saved ? t('settings_saved') : pendingLang !== language ? t('settings_lang_pending') : ''}
            </p>
          </div>
        </section>

        <section className="form-section">
          <h2>{t('set_data')}</h2>
          <p className="prose">{t('set_data_stored')}</p>
        </section>
      </div>
    </div>
  )
}
