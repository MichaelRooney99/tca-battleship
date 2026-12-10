import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted fonts: the build copies these files into docs/, the service
// worker precaches them, and the app looks the same offline. Latin subset
// only, and only the weights the app actually uses.
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-700.css'

import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
