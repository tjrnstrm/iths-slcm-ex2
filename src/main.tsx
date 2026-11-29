import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'
// Imported before the app so errors logged while the app loads are counted too.
import './lib/monitor'
import { router } from './router.tsx'
import { installGlobalErrorLogging } from './lib/logger'

installGlobalErrorLogging()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
