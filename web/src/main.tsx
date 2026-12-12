import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { I18nProvider } from '@kit/i18n'
import { tugOfWarModule } from '@game/index'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider game={tugOfWarModule.i18n}>
      <App />
    </I18nProvider>
  </StrictMode>,
)
