import jsPDF from 'jspdf'
import { Download, ImageUp, RotateCcw, ScanLine } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import PageHeader from '@/components/PageHeader'
import { useLanguage } from '@/context/LanguageContext'
import { api } from '@/services/apiClient'

const ACCEPTED = ['image/jpeg', 'image/png']
const EMPTY_PATIENT = { name: '', gender: '', age: '', abha: '' }

/** Anything but "Normal" warrants a referral. */
const isConcerning = (label) => label !== 'Normal'

const RED = [239, 68, 68]
const RED_BG = [254, 242, 242]
const RED_TEXT = [185, 28, 28]
const GREEN = [34, 197, 94]
const GREEN_BG = [240, 253, 244]
const GREEN_TEXT = [21, 128, 61]

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/** Renders the screening result straight into a PDF (jsPDF), so "download" hands
 * back an actual .pdf — no print dialog, no intermediate HTML file. */
async function buildReportPdf({ result, submitted }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 16
  let y = 20

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(15, 23, 42)
  doc.text('Oral Cancer Screening Report', margin, y)
  y += 8

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(100)
  const patientLine = submitted?.name
    ? `${submitted.name} · ${submitted.gender} · ${submitted.age}${submitted.abha ? ` · ABHA ${submitted.abha}` : ''}`
    : 'Anonymous screening'
  doc.text(patientLine, margin, y)
  y += 6
  doc.text(`Generated ${new Date().toLocaleString()}`, margin, y)
  y += 10

  const concerning = isConcerning(result.label)
  const [br, bg, tx] = concerning ? [RED, RED_BG, RED_TEXT] : [GREEN, GREEN_BG, GREEN_TEXT]
  doc.setFillColor(...bg)
  doc.setDrawColor(...br)
  doc.roundedRect(margin, y, pageWidth - margin * 2, 14, 2, 2, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(...tx)
  doc.text(result.label, margin + 4, y + 9)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.text(`${(result.confidence * 100).toFixed(1)}%`, pageWidth - margin - 4, y + 9, { align: 'right' })
  y += 14 + 10

  const heroImage = result.processing_steps?.find((s) => s.label === 'Original')?.image
  if (heroImage) {
    try {
      const img = await loadImage(heroImage)
      const maxW = 80
      const maxH = 60
      const ratio = Math.min(maxW / img.width, maxH / img.height)
      const w = img.width * ratio
      const h = img.height * ratio
      doc.addImage(heroImage, 'PNG', (pageWidth - w) / 2, y, w, h, undefined, 'FAST')
      y += maxH + 10
    } catch {
      // Image failed to decode — skip it rather than fail the whole report.
    }
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(15, 23, 42)
  doc.text('Class probabilities', margin, y)
  y += 8

  const barWidth = pageWidth - margin * 2
  Object.entries(result.probabilities)
    .sort((a, b) => b[1] - a[1])
    .forEach(([name, value]) => {
      const [barColor, textColor] = isConcerning(name) ? [RED, RED_TEXT] : [GREEN, GREEN_TEXT]
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(...textColor)
      doc.text(name, margin, y)
      doc.setTextColor(80)
      doc.text(`${value.toFixed(1)}%`, pageWidth - margin, y, { align: 'right' })
      const barY = y + 2
      doc.setFillColor(226, 232, 240)
      doc.rect(margin, barY, barWidth, 2, 'F')
      doc.setFillColor(...barColor)
      doc.rect(margin, barY, barWidth * (value / 100), 2, 'F')
      y += 10
    })
  y += 4

  if (result.processing_steps?.length) {
    if (y > 200) {
      doc.addPage()
      y = 20
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(15, 23, 42)
    doc.text('Processing breakdown', margin, y)
    y += 8

    // Wraps into rows of `cols` images, breaking to a new page between rows
    // rather than mid-image — the step count varies (Grad-CAM steps may be
    // skipped if the heatmap fails, or absent entirely for normal
    // predictions), so this can't assume a fixed layout.
    const cols = result.processing_steps.length === 1 ? 1 : 3
    const gap = 6
    const cellWidth = cols === 1 ? Math.min(70, pageWidth - margin * 2) : (pageWidth - margin * 2 - gap * (cols - 1)) / cols
    const rowStartX = margin + (pageWidth - margin * 2 - (cols * cellWidth + gap * (cols - 1))) / 2
    let rowY = y

    for (let i = 0; i < result.processing_steps.length; i++) {
      const col = i % cols
      if (col === 0) {
        if (i > 0) y = rowY + cellWidth + 14
        if (y + cellWidth + 14 > 280) {
          doc.addPage()
          y = 20
        }
        rowY = y
      }

      const step = result.processing_steps[i]
      const x = rowStartX + col * (cellWidth + gap)
      const label = result.processing_steps.length === 1 ? result.label : step.label
      try {
        const img = await loadImage(step.image)
        const ratio = Math.min(cellWidth / img.width, cellWidth / img.height)
        const w = img.width * ratio
        const h = img.height * ratio
        doc.addImage(step.image, 'PNG', x + (cellWidth - w) / 2, rowY + (cellWidth - h) / 2, w, h, undefined, 'FAST')
      } catch {
        // Skip a step image that fails to decode rather than aborting the report.
      }

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(100)
      doc.text(doc.splitTextToSize(label, cellWidth), x + cellWidth / 2, rowY + cellWidth + 5, { align: 'center' })
    }
    y = rowY + cellWidth + 14
  }

  if (y > 275) {
    doc.addPage()
    y = 20
  }
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8)
  doc.setTextColor(120)
  doc.text('Screening aid only — not a diagnosis. Confirm findings with a clinician.', margin, Math.max(y, 285))

  return doc
}

export default function ScreeningPage() {
  const { t } = useLanguage()

  const [patient, setPatient] = useState(EMPTY_PATIENT)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [errors, setErrors] = useState({})
  const [result, setResult] = useState(null)
  const [submitted, setSubmitted] = useState(null)
  const [apiError, setApiError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [reportBusy, setReportBusy] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    // Without this the blob URL leaks on every new selection.
    return () => URL.revokeObjectURL(url)
  }, [file])

  const set = (k) => (e) => setPatient((p) => ({ ...p, [k]: e.target.value }))

  const handleFiles = (files) => {
    const chosen = files?.[0]
    if (chosen && ACCEPTED.includes(chosen.type)) {
      setFile(chosen)
      setErrors((e) => ({ ...e, file: undefined }))
    }
  }

  const validate = () => {
    const found = {}
    if (!patient.name.trim()) found.name = t('screen_err_name')
    if (!patient.gender) found.gender = t('screen_err_gender')
    if (!patient.age || Number(patient.age) <= 0) found.age = t('screen_err_age')
    if (!file) found.file = t('screen_err_image')
    return found
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError(null)

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return

    setLoading(true)
    try {
      setResult(await api.predict(file, patient))
      setSubmitted(patient)
    } catch (err) {
      setApiError(err.message)
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setPatient(EMPTY_PATIENT)
    setFile(null)
    setErrors({})
    setResult(null)
    setSubmitted(null)
    setApiError(null)
  }

  async function handleDownloadReport() {
    if (!result || reportBusy) return
    setReportBusy(true)
    try {
      const doc = await buildReportPdf({ result, submitted })
      const namePart = submitted?.name ? submitted.name.trim().replace(/\s+/g, '_') : 'screening'
      doc.save(`${namePart}-report-${new Date().toISOString().slice(0, 10)}.pdf`)
    } finally {
      setReportBusy(false)
    }
  }

  const fields = [
    { key: 'name', label: t('screen_name'), required: true },
    { key: 'gender', label: t('screen_gender'), required: true, select: true },
    { key: 'age', label: t('screen_age'), required: true, type: 'number' },
    { key: 'abha', label: t('screen_abha'), placeholder: t('screen_optional') },
  ]

  const steps = result?.processing_steps ?? []

  return (
    <div className="page">
      <PageHeader title={t('screen_title')} subtitle={t('screen_sub')} />

      <form onSubmit={handleSubmit}>
        <div className="panel">
          <section className="form-section">
            <h2>{t('screen_patient')}</h2>
            <div className="form-grid">
              {fields.map((f) => {
                const control = {
                  id: f.key,
                  className: 'input',
                  value: patient[f.key],
                  onChange: set(f.key),
                  'aria-required': f.required || undefined,
                  'aria-invalid': errors[f.key] ? true : undefined,
                  'aria-describedby': errors[f.key] ? `${f.key}-error` : undefined,
                }
                return (
                  <div key={f.key} className="field">
                    <label htmlFor={f.key}>
                      {f.label}
                      {f.required && <span className="required" aria-hidden="true"> *</span>}
                    </label>
                    {f.select ? (
                      <select {...control}>
                        <option value="">{t('screen_select')}</option>
                        <option value="Male">{t('screen_male')}</option>
                        <option value="Female">{t('screen_female')}</option>
                        <option value="Other">{t('screen_other')}</option>
                      </select>
                    ) : (
                      <input
                        {...control}
                        type={f.type || 'text'}
                        min={f.type === 'number' ? 1 : undefined}
                        max={f.type === 'number' ? 120 : undefined}
                        placeholder={f.placeholder}
                        autoComplete="off"
                      />
                    )}
                    {errors[f.key] && (
                      <p id={`${f.key}-error`} className="field-error">
                        {errors[f.key]}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          <section className="form-section">
            <h2>{t('screen_image')}</h2>
            <div className="stack">
              <div
                role="button"
                tabIndex={0}
                className={dragging ? 'dropzone is-dragging' : 'dropzone'}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    inputRef.current?.click()
                  }
                }}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files) }}
              >
                {preview ? (
                  <img src={preview} alt="Selected scan" />
                ) : (
                  <div>
                    <ImageUp size={28} aria-hidden="true" />
                    <p className="dropzone-title">{t('screen_drop')}</p>
                    <p className="small muted">{t('screen_browse')}</p>
                  </div>
                )}
              </div>

              <input ref={inputRef} type="file" accept="image/jpeg,image/png" onChange={(e) => handleFiles(e.target.files)} hidden />

              {file && <p className="small muted file-name">{file.name}</p>}
              {errors.file && <p className="field-error">{errors.file}</p>}
              {apiError && (
                <div role="alert" className="notice notice-error">
                  {apiError}
                </div>
              )}

              <div className="actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <ScanLine size={16} aria-hidden="true" /> {loading ? t('screen_analyzing') : t('screen_analyze')}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleReset} disabled={loading}>
                  <RotateCcw size={15} aria-hidden="true" /> {t('screen_reset')}
                </button>
              </div>
            </div>
          </section>
        </div>

        {result && (
          <section
            className={isConcerning(result.label) ? 'panel report is-refer' : 'panel report is-clear'}
            aria-label={t('screen_result')}
            aria-live="polite"
          >
            <header className="report-head">
              <h2 className="report-finding">{result.label}</h2>
              <p className="report-confidence">
                <strong>{(result.confidence * 100).toFixed(1)}%</strong> {t('dash_conf')}
              </p>
            </header>

            <ul className="report-block probabilities">
              {Object.entries(result.probabilities)
                .sort((a, b) => b[1] - a[1])
                .map(([name, value]) => (
                  <li key={name}>
                    <span>{name}</span>
                    <span className="bar">
                      <span className={isConcerning(name) ? 'is-refer' : 'is-clear'} style={{ width: `${value}%` }} />
                    </span>
                    <span className="num">{value.toFixed(1)}%</span>
                  </li>
                ))}
            </ul>

            {steps.length > 0 && (
              <div className="report-block">
                <h3>{t('screen_processing')}</h3>
                {/* A single step is the original image alone (normal findings skip
                    segmentation and Grad-CAM), captioned with the finding. */}
                <div className={steps.length === 1 ? 'figures is-single' : 'figures'}>
                  {steps.map((step) => (
                    <figure key={step.label}>
                      <img src={step.image} alt={step.label} />
                      <figcaption className="small muted">{steps.length === 1 ? result.label : step.label}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {submitted?.name && (
              <dl className="report-block report-patient">
                <div><dt>{t('screen_name')}</dt><dd>{submitted.name}</dd></div>
                <div><dt>{t('screen_gender')}</dt><dd>{t(`screen_${submitted.gender.toLowerCase()}`)}</dd></div>
                <div><dt>{t('screen_age')}</dt><dd>{submitted.age}</dd></div>
                {submitted.abha && <div><dt>{t('screen_abha')}</dt><dd>{submitted.abha}</dd></div>}
              </dl>
            )}

            <footer className="report-block report-foot">
              <p className="small muted">{t('screen_disclaimer')}</p>
              <button type="button" className="btn btn-primary" onClick={handleDownloadReport} disabled={reportBusy}>
                <Download size={16} aria-hidden="true" /> {reportBusy ? t('auth_processing') : t('screen_download_report')}
              </button>
            </footer>
          </section>
        )}
      </form>
    </div>
  )
}
