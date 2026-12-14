import { RefreshCw, ScanLine } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import PageHeader from '@/components/PageHeader'
import { useLanguage } from '@/context/LanguageContext'
import { useUser } from '@/context/UserContext'
import { api } from '@/services/apiClient'

const NORMAL_CLASS = 1
const isConcerning = (row) => row.predicted_class !== NORMAL_CLASS

function formatDate(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function DashboardHome() {
  const { user } = useUser()
  const { t } = useLanguage()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const firstName = (user?.name || user?.full_name || '').trim().split(/\s+/)[0]

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await api.screenings(10))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const s = data?.stats
  const stats = [
    { key: 'total', label: t('dash_total'), sub: t('dash_total_sub'), value: s?.total ?? '—' },
    { key: 'flagged', label: t('dash_flagged'), sub: t('dash_flagged_sub'), value: s?.flagged ?? '—', isAlert: s?.flagged > 0 },
    {
      key: 'conf',
      label: t('dash_confidence'),
      sub: t('dash_confidence_sub'),
      value: s?.avg_confidence != null ? `${(s.avg_confidence * 100).toFixed(1)}%` : '—',
    },
    {
      key: 'last',
      label: t('dash_last'),
      sub: t('dash_last_sub'),
      value: s?.last_at ? formatDate(s.last_at) : '—',
      isDate: true,
    },
  ]

  const rows = data?.screenings ?? []

  return (
    <div className="page">
      <PageHeader
        title={firstName ? `${t('dash_welcome')}, ${firstName}` : t('dash_welcome')}
        subtitle={t('dash_summary')}
      >
        <button type="button" className="btn btn-secondary" onClick={load}>
          <RefreshCw size={16} aria-hidden="true" /> {t('dash_refresh')}
        </button>
        <Link to="/screening" className="btn btn-primary">
          <ScanLine size={16} aria-hidden="true" /> {t('dash_new')}
        </Link>
      </PageHeader>

      {error && (
        <div role="alert" className="notice notice-error">
          {error}{' '}
          <button type="button" className="link-btn" onClick={load}>
            Retry
          </button>
        </div>
      )}

      <dl className="panel stats">
        {stats.map(({ key, label, sub, value, isDate, isAlert }) => (
          <div key={key} className={isAlert ? 'stat is-alert' : 'stat'}>
            <dt>{label}</dt>
            <dd className={isDate ? 'stat-value is-date' : 'stat-value'}>
              {loading ? <span className="skeleton" /> : value}
            </dd>
            <dd className="small muted">{sub}</dd>
          </div>
        ))}
      </dl>

      <section className="panel">
        <div className="panel-head">
          <h2>{t('dash_recent')}</h2>
        </div>

        {loading ? (
          <div className="empty">
            <span className="skeleton" /> <span className="skeleton" /> <span className="skeleton" />
          </div>
        ) : rows.length === 0 ? (
          <div className="empty">
            <p className="muted">{t('dash_none')}</p>
            <Link to="/screening" className="btn btn-secondary">
              {t('dash_first')}
            </Link>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t('dash_patient')}</th>
                <th scope="col">{t('dash_date')}</th>
                <th scope="col">{t('dash_result')}</th>
                <th scope="col" className="num">{t('dash_conf')}</th>
                <th scope="col">{t('dash_action')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="cell-patient">{row.patient_name || '—'}</td>
                  <td className="cell-date">{formatDate(row.created_at)}</td>
                  <td className="cell-result">{row.label}</td>
                  <td className="cell-conf num">{(row.confidence * 100).toFixed(1)}%</td>
                  <td className="cell-action">
                    <span className={isConcerning(row) ? 'status is-refer' : 'status is-clear'}>
                      {isConcerning(row) ? t('dash_referral') : t('dash_clear')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
