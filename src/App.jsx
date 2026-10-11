import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { LANGS, ROUTES } from './routes.js'
import { Nav } from './components/Header.jsx'
import { Footer } from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Services from './pages/Services.jsx'
import Work from './pages/Work.jsx'
import About from './pages/About.jsx'
import { WhatsAppFloat } from './components/ui.jsx'
import { useHead, useLang } from './i18n.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'
import Privacy from './pages/Privacy.jsx'

const PAGES = {
  home: <Home />,
  services: <Services />,
  work: <Work />,
  about: <About />,
  contact: <Contact />,
  privacy: <Privacy />,
}

function ScrollToTop() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    // After client-side navigation move focus to the new page so keyboard and screen reader users start at the top.
    if (first.current) first.current = false
    else document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
  return null
}

export default function App() {
  const { t } = useLang()
  useHead()
  return (
    <>
      <a className="skip" href="#main">{t.nav.skip}</a>
      <ScrollToTop />
      <Nav />
      <Routes>
        {Object.entries(ROUTES).flatMap(([key, paths]) =>
          LANGS.map((l) => <Route key={key + l} path={paths[l]} element={PAGES[key]} />),
        )}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <WhatsAppFloat />
    </>
  )
}
