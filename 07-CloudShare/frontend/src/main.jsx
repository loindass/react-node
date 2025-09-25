import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CloudShare from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CloudShare/>
  </StrictMode>,
)
