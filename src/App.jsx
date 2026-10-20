import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { LANGS, ROUTES } from './routes.js'
import { Nav } from './components/Header.jsx'
import { Footer, useWaFloat } from './components/Footer.jsx'
import { World } from './components/Sections.jsx'
import Home from './pages/Home.jsx'
import Services from './pages/Services.jsx'
import Work from './pages/Work.jsx'
import About from './pages/About.jsx'
import { WhatsAppFloat } from './components/ui.jsx'
import { Notice } from './components/Notice.jsx'
import { useHead, useLang } from './i18n.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'
import Privacy from './pages/Privacy.jsx'
import ServicePage from './pages/ServicePage.jsx'

const PAGES = {
  home: <Home />,
  services: <Services />,
  svcSocial: <ServicePage kind="social" />,
  svcWeb: <ServicePage kind="web" />,
  svcMobile: <ServicePage kind="mobile" />,
  svcSoftware: <ServicePage kind="software" />,
  work: <Work />,
  about: <About />,
  contact: <Contact />,
  privacy: <Privacy />,
}

function ScrollToTop() {
  const { pathname } = useLocation()
  const { key } = useLang()
  const first = useRef(true)
  const prevKey = useRef(key)
  useEffect(() => {
    // switching language keeps the same page: stay where the reader is, only re-measure (the copy changed length)
    const sameDoc = prevKey.current === key && !first.current
    prevKey.current = key
    const fx = document.documentElement.classList.contains('fx')
    if (sameDoc) {
      if (fx) import('./motion/scroll.js').then(({ ScrollTrigger }) => requestAnimationFrame(() => ScrollTrigger.refresh()))
      return
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    // smooth scrolling keeps its own position: jump it too, then re-measure every scroll-driven section
    if (fx) import('./motion/scroll.js').then(({ getLenis, ScrollTrigger }) => {
      getLenis()?.scrollTo(0, { immediate: true, force: true })
      requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    // After client-side navigation move focus to the new page so keyboard and screen reader users start at the top.
    if (first.current) first.current = false
    else document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname, key])
  return null
}

// Smooth scrolling belongs to the whole site, not to whichever page happened to load first.
function useSmoothScroll() {
  useEffect(() => {
    if (document.documentElement.classList.contains('fx')) import('./motion/scroll.js').then((m) => m.initSmoothScroll())
  }, [])
}

export default function App() {
  const { t, key } = useLang()
  useHead()
  useSmoothScroll()
  useWaFloat()
  return (
    <>
      <a className="skip" href="#main">{t.nav.skip}</a>
      <ScrollToTop />
      <World comet={key === 'home'} />
      <Nav />
      <Routes>
        {Object.entries(ROUTES).flatMap(([key, paths]) =>
          LANGS.map((l) => <Route key={key + l} path={paths[l]} element={PAGES[key]} />),
        )}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <WhatsAppFloat />
      <Notice />
    </>
  )
}
