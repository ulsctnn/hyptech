import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { LangProvider } from './i18n.jsx'
import { initAnalytics } from './analytics.js'
import { runIntro } from './intro.js'
import './styles.css'

const app = (
  <BrowserRouter>
    <LangProvider>
      <App />
    </LangProvider>
  </BrowserRouter>
)
const root = document.getElementById('root')

// Pages are prerendered at build time, so hydrate them. The 404 shell is generic (it can be served for any
// unknown URL, in either language), and the dev server has no prerendered markup: render those from scratch.
if (document.documentElement.dataset.ssr === 'page') hydrateRoot(root, app)
else createRoot(root).render(app)

runIntro()
initAnalytics()
