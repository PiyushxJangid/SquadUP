import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Initialize Feather icons after render
const root = createRoot(document.getElementById('root'))

root.render(
  <StrictMode>
    <App />
  </StrictMode>
)

// Initialize Feather icons
if (typeof window !== 'undefined' && window.feather) {
  window.feather.replace()
  
  // Also replace on route changes
  setInterval(() => {
    if (window.feather) {
      window.feather.replace()
    }
  }, 1000)
}
