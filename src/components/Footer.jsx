import { Link } from 'react-router-dom'
import { Arrow, InstagramIcon, MailIcon, PinIcon, Reveal, ShaderCanvas, WhatsAppIcon } from './ui.jsx'
import { EMAIL, INSTAGRAM, PHONE, useLang, useWaHref } from '../i18n.jsx'

export function Cta() {
  const { t, path } = useLang()
  return (
    <section className="cta" id="contact">
      <ShaderCanvas id="cta-canvas" speed={1.3} />
      <div className="grain" />
      <div className="cta-in">
        <Reveal as="h2">{t.cta.h1}<br />{t.cta.h2}</Reveal>
        <Reveal as="p" delay=".1s">{t.cta.text}</Reveal>
        <Reveal className="cta-actions" delay=".2s">
          <Link to={path('contact')} className="btn btn-light">{t.nav.cta} <Arrow /></Link>
          <a href={`mailto:${EMAIL}`} className="btn btn-ghost">{EMAIL}</a>
        </Reveal>
      </div>
    </section>
  )
}

export function Footer() {
  const { t, path } = useLang()
  const f = t.footer
  const waHref = useWaHref()
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <div className="logo">hyptech</div>
            <p>{f.desc}</p>
          </div>
          <div>
            <h2 className="foot-h">{f.explore}</h2>
            <Link to={path('services')}>{t.nav.services}</Link>
            <Link to={path('work')}>{t.nav.work}</Link>
            <Link to={path('about')}>{t.nav.about}</Link>
            <Link to={path('contact')}>{t.nav.contact}</Link>
          </div>
          <div>
            <h2 className="foot-h">{f.hi}</h2>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="ig-link">
              <WhatsAppIcon />{PHONE.display}
            </a>
            <a href={`mailto:${EMAIL}`} className="ig-link"><MailIcon />{EMAIL}</a>
            <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className="ig-link">
              <InstagramIcon />{INSTAGRAM.handle}
            </a>
            <span className="loc ig-link"><PinIcon />{f.location}</span>
          </div>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} HypTech Studio. {f.rights} <Link to={path('privacy')}>{t.nav.privacy}</Link></span>
          <span>{f.tagline}</span>
        </div>
      </div>
    </footer>
  )
}
