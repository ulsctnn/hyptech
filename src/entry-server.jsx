// Build-time entry: renders a URL to HTML for scripts/prerender.mjs. Not shipped to the browser.
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App.jsx'
import { LangProvider, copy } from './i18n.jsx'

export const render = (url) =>
  renderToString(
    <StaticRouter location={url}>
      <LangProvider>
        <App />
      </LangProvider>
    </StaticRouter>,
  )

export { copy }
export { buildHead, headHtml } from './seo.js'
export { LANGS, ROUTES, SITE } from './routes.js'
