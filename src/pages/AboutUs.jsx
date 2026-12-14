import { useState } from 'react'

import Dialog from '@/components/Dialog'
import { useLanguage } from '@/context/LanguageContext'

const LEADERSHIP = [
  {
    id: 'director',
    name: 'Dr. Usha Manjunath',
    role: 'Professor & Director, IIHMR Bangalore',
    src: '/assets/Screenshot%202026-03-19%20220050.png',
    bio: 'Professor with 25+ years of experience. Leads the IIHMR institute and its AI healthcare initiatives.',
    email: 'director@ihmr.ai',
    tags: ['Healthcare Management', 'AI Research', 'Leadership'],
  },
  {
    id: 'admire',
    name: 'Dr. Akash Prabhune',
    role: 'Assistant Professor & Lead ADMIRE, IIHMR Bangalore',
    src: '/assets/Screenshot 2026-03-24 155953.png',
    bio: 'Lead of AI-driven Medical Research (ADMIRE). Spearheads cross-disciplinary projects combining oral oncology, data science, and clinical outcomes.',
    email: 'admire@ihmr.ai',
    tags: ['ADMIRE Lead', 'Clinical AI', 'Dentist'],
  },
]

// Team photos are background-removed onto white (originals in assets/_originals).
const TEAM = [
  { id: 'vs', name: 'Mr. Vinay R Srihari', role: 'Assistant Professor, IIHMR Bangalore', src: '/assets/vinay-white.png', bio: 'Expert in health management research and AI-driven medical solutions.', tags: ['Health Management', 'Research', 'AI'] },
  { id: 'at', name: 'Mr. Ankur Thakur', role: 'Full Stack Developer, IIHMR Bangalore', src: '/assets/ankur-white.png', bio: 'Builds and maintains the Prayaas web application.', tags: ['Full Stack', 'React', 'FastAPI'] },
  { id: 'ak', name: 'Ms. Akila', role: 'Data Scientist, IIHMR Bangalore', src: '/assets/akila-white.png', bio: 'Works on CNN-based screening models and evaluation.', tags: ['PyTorch', 'CNN', 'Image Processing'] },
  { id: 'hb', name: 'Mr. Hemanth B', role: 'Full Stack Developer & Research Officer, IIHMR Bangalore', src: '/assets/hemanth-white.png', bio: 'Built the Prayaas oral cancer screening pipeline and web app.', tags: ['Full Stack', 'Screening Pipeline', 'Computer Vision'] },
]

const PAPERS = [
  {
    id: 1,
    title: 'AI-based Screening for Oral Cancer and Premalignant Lesions from Oral Cavity Images',
    authors: 'IIHMR Bangalore — ADMIRE',
    journal: 'IIHMR Bangalore',
    year: '2025',
    abstract:
      'We present a deep learning pipeline that classifies oral cavity images into three clinically meaningful classes — oral cancer, no abnormality, and oral premalignant lesion (OPMD). Evaluated on 700 labelled images, the model reaches 89.0% accuracy with 0.86 recall on cancer cases.',
    pdfUrl: '#',
  },
]

/** Square photo, with the person's initials behind it in case the file is missing. */
function PersonPhoto({ src, name }) {
  // Skip any honorific, so "Mr. Ankur Thakur" gives "AT".
  const initials = name
    .split(/\s+/)
    .map((w) => w.replace(/[^A-Za-z]/g, ''))
    .filter((w) => w && !/^(MR|MS|MRS|DR)$/i.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="photo">
      <span aria-hidden="true">{initials}</span>
      <img
        src={src}
        alt={name}
        onError={(e) => {
          e.target.style.display = 'none'
        }}
      />
    </div>
  )
}

export default function AboutUs() {
  const { t } = useLanguage()
  const [activePaper, setActivePaper] = useState(null)

  // Numbers come from the model evaluation over the 700 labelled images.
  const stats = [
    { label: t('about_screened'), value: '700' },
    { label: t('about_accuracy'), value: '89.0%' },
    { label: t('about_hospitals'), value: '1' },
    { label: t('about_papers'), value: <a href="#research-papers">{PAPERS.length}</a> },
  ]

  return (
    <div className="page">
      <header className="about-head">
        <img
          src="/cropped-cropped-IIHMR-Logo-03.png"
          alt="IIHMR Bangalore"
          className="inst-logo"
        />
        <h1>{t('about_title')}</h1>
        <p className="prose">
          Institute of Health Management Research (IIHMR), Bangalore, is a premier institution specializing in
          healthcare management education, research, and training. Established in 2004, it serves as the South Campus
          of the IIHMR Group.
        </p>
        <p className="about-contact">
          <a href="https://maps.google.com/?q=IIHMR+Bangalore" target="_blank" rel="noopener noreferrer">
            Bangalore, India
          </a>
          <a href="mailto:admire.digihealth@iihmrbangalore.edu.in">admire.digihealth@iihmrbangalore.edu.in</a>
        </p>
      </header>

      <dl className="panel stats">
        {stats.map(({ label, value }) => (
          <div key={label} className="stat">
            <dt>{label}</dt>
            <dd className="stat-value">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="about-columns">
        <section>
          <h2>{t('about_mission')}</h2>
          <p>
            To make oral cancer screening accessible at the point of primary care — turning a phone photograph of the
            oral cavity into a structured, AI-backed risk assessment that a health worker can act on immediately.
          </p>
        </section>
        <section>
          <h2>{t('about_tech')}</h2>
          <p>
            A convolutional neural network operating on 224×224 images with CLAHE contrast enhancement, classifying
            into oral cancer, no abnormality, and premalignant lesion. Evaluated at 89.0% accuracy with 0.86 recall on
            cancer cases across 700 labelled images.
          </p>
        </section>
      </div>

      <section>
        <h2 className="section-title">{t('about_leadership')}</h2>
        <ul className="leads">
          {LEADERSHIP.map((p) => (
            <li key={p.id} className="panel lead">
              <PersonPhoto src={p.src} name={p.name} />
              <div>
                <h3>{p.name}</h3>
                <p className="role">{p.role}</p>
                <p>{p.bio}</p>
                <p className="small muted">{p.tags.join(', ')}</p>
                <a className="small" href={`mailto:${p.email}`}>{p.email}</a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="section-title">{t('about_team')}</h2>
        <ul className="team">
          {TEAM.map((m) => (
            <li key={m.id}>
              <PersonPhoto src={m.src} name={m.name} />
              <h3>{m.name}</h3>
              <p className="role">{m.role}</p>
              <p className="small">{m.bio}</p>
              <p className="small muted">{m.tags.join(', ')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="research-papers">
        <h2 className="section-title">{t('about_papers')}</h2>
        <ul className="panel papers">
          {PAPERS.map((paper) => (
            <li key={paper.id}>
              <button type="button" onClick={() => setActivePaper(paper)}>
                <strong>{paper.title}</strong>
                <span className="small muted">
                  {paper.authors}, {paper.year}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {activePaper && (
        <Dialog title={activePaper.title} width={560} onClose={() => setActivePaper(null)}>
          <p className="small muted">
            {activePaper.authors}, {activePaper.year}
          </p>
          <p>{activePaper.abstract}</p>
          <div className="dialog-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setActivePaper(null)}>
              {t('common_close')}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
