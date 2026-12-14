import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource-variable/anek-latin'
import '@fontsource-variable/anek-devanagari'
import '@fontsource-variable/anek-telugu'
import '@fontsource-variable/anek-tamil'
import '@fontsource-variable/anek-kannada'

import App from '@/App.jsx'
import '@/styles/index.css'
import '@/styles/app.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
