import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { InstagramIcon, MailIcon, PinIcon, WhatsAppIcon } from './ui.jsx'
import { Kinetic, sliceGradients } from './Header.jsx'
import { EMAIL, INSTAGRAM, PHONE, useLang, useWaHref } from '../i18n.jsx'
import { SERVICES } from '../routes.js'

// The planet's surface: the footer continues the closing scene's black core. Links on top, then the
// wordmark, which rises letter by letter out of a blur the first time it comes into view.
export function Footer() {
  const { t, path } = useLang()
  const f = t.footer
  const waHref = useWaHref()
  const mark = useRef(null)

  useEffect(() => {
    const el = mark.current
    sliceGradients(el.parentNode)
    const ro = new ResizeObserver(() => sliceGradients(el.parentNode))
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold: 0.35 })
    io.observe(el)
    return () => { ro.disconnect(); io.disconnect() }
  }, [])

  return (
    <footer className="foot" data-theme="dark">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-lead">
            <p>{f.desc}</p>
          </div>
          <nav className="foot-col" aria-label={t.nav.services}>
            <h2>{t.nav.services}</h2>
            <ul>
              {SERVICES.map(({ kind, key }) => <li key={key}><NavLink to={path(key)} end>{t.svc[kind].name}</NavLink></li>)}
              <li><NavLink to={path('services')} end>{t.svcPage.all}</NavLink></li>
            </ul>
          </nav>
          <nav className="foot-col" aria-label={f.studio}>
            <h2>{f.studio}</h2>
            <ul>
              <li><NavLink to={path('work')}>{t.nav.work}</NavLink></li>
              <li><NavLink to={path('about')}>{t.nav.about}</NavLink></li>
              <li><NavLink to={path('contact')}>{t.nav.contact}</NavLink></li>
              <li><NavLink to={path('privacy')}>{t.nav.privacy}</NavLink></li>
            </ul>
          </nav>
          <div className="foot-col">
            <h2>{f.hi}</h2>
            <ul>
              <li><a href={waHref} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{PHONE.display}</a></li>
              <li><a href={`mailto:${EMAIL}`}><MailIcon />{EMAIL}</a></li>
              <li><a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer"><InstagramIcon />{INSTAGRAM.handle}</a></li>
              <li><span><PinIcon />{f.location}</span></li>
            </ul>
          </div>
        </div>
        <p className="foot-mark kt-g" ref={mark} aria-hidden="true"><Kinetic text="hyptech" /></p>
        <div className="foot-legal">
          <span>© {new Date().getFullYear()} HypTech Studio. {f.rights}</span>
          <span>{f.tagline}</span>
        </div>
      </div>
    </footer>
  )
}

// Present everywhere, never in the way: hidden while the intro and the opening horizon play, while the menu
// is open and once the footer (which carries the same link) is on screen. On touch screens it also steps
// aside while you scroll down to read and comes back as soon as you scroll up.
export function useWaFloat() {
  useEffect(() => {
    const html = document.documentElement
    const foot = document.querySelector('footer.foot')
    const io = new IntersectionObserver(([e]) => html.classList.toggle('foot-in', e.isIntersecting), { rootMargin: '0px 0px -12% 0px' })
    if (foot) io.observe(foot)
    let y = window.scrollY
    const touch = matchMedia('(hover: none)').matches
    const onScroll = () => {
      const ny = window.scrollY
      if (Math.abs(ny - y) < 10) return
      html.classList.toggle('wa-away', ny > y && ny > 200)
      y = ny
    }
    if (touch) addEventListener('scroll', onScroll, { passive: true })
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); html.classList.remove('foot-in', 'wa-away') }
  }, [])
}

