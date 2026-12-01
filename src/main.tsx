import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './content-architecture.css'
import './typography.css'
import './website-layout.css'
import './landing.css'
import './design/industrial-tokens.css'
import './design/industrial-components.css'
import './dreamhouse.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { initTelemetry } from './utils/telemetry.ts'

initTelemetry()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary scope="root-app" fallbackTitle="Threat Zone Command Center interrupted">
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
