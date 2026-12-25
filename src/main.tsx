import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Keep the server's category list available when React replaces the initial markup.
const collection = document.getElementById('ecolink-collection')
if (collection) {
  collection.setAttribute('type', 'application/json')
  document.head.appendChild(collection)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
