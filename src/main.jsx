import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { SiteDataProvider } from './context/SiteDataContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <SiteDataProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </SiteDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>
)
