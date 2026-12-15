import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import '@fontsource/poppins/700.css'
import '@fontsource/pt-sans/400.css'
import '@fontsource/pt-sans/700.css'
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
