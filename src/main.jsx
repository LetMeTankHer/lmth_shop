
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './i18n'
import { ThemeProvider } from './context/ThemeContext'
import { testSupabaseConnection } from './lib/testSupaBase'

testSupabaseConnection()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
)
