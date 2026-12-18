import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'
import { saveNow } from './store/hub'

registerSW({ immediate: true })
addEventListener('pagehide', () => void saveNow())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
