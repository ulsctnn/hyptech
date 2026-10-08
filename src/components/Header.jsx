import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Arrow, Reveal, ShaderCanvas } from './ui.jsx'
import { useLang } from '../i18n.jsx'

function LangSwitch() {
  const { lang, setLang } = useLang()
  return (
    <div className="lang" role="group" aria-label="Language">
      {['tr', 'en'].map((l) => (
        <button
          key={l}
          type="button"
          className={lang === l ? 'on' : ''}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export function Nav() {
  const { t } = useLang()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const links = [
    ['/services', t.nav.services],
    ['/work', t.nav.work],
    ['/about', t.nav.about],
    ['/contact', t.nav.contact],
  ]

  return (
    <nav className={`${scrolled || open ? 'scrolled' : ''} ${open ? 'open' : ''}`.trim()}>
      <div className="wrap nav-in">
        <Link to="/" className="logo" aria-label="hyptech">hyptech</Link>
        <div className="nav-links">
          {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
        </div>
        <div className="nav-right">
          <LangSwitch />
          <Link to="/contact" className="btn btn-light nav-cta">{t.nav.cta}</Link>
          <button
            type="button"
            className="burger"
            aria-label={t.nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span /><span />
          </button>
        </div>
      </div>
    </nav>
  )
}

export function Hero() {
  const { t } = useLang()
  const h = t.hero
  return (
    <header className="hero" id="top">
      <ShaderCanvas id="hero-canvas" speed={1} />
      <div className="grain" />
      <div className="wrap hero-in">
        <Reveal className="tag"><i />{h.tag}</Reveal>
        <h1 aria-label={h.aria}>
          <span><b style={{ '--d': '.15s' }}>{h.l1}</b></span>
          <span><b style={{ '--d': '.3s' }}>{h.l2}</b></span>
        </h1>
        <div className="hero-sub">
          <Reveal as="p" delay=".7s">{h.sub}</Reveal>
          <Reveal className="hero-actions" delay=".85s">
            <Link to="/contact" className="btn btn-light">{h.cta1} <Arrow /></Link>
            <Link to="/work" className="btn btn-ghost">{h.cta2}</Link>
          </Reveal>
        </div>
      </div>
    </header>
  )
}

// Compact shader header used on inner pages.
export function PageHero({ eyebrow, title, titleGrad, intro }) {
  return (
    <header className="page-hero">
      <ShaderCanvas speed={0.8} />
      <div className="grain" />
      <div className="wrap page-hero-in">
        <Reveal as="span" className="eyebrow">{eyebrow}</Reveal>
        <Reveal as="h1" delay=".08s">{title} <span className="grad-light">{titleGrad}</span></Reveal>
        <Reveal as="p" delay=".16s">{intro}</Reveal>
      </div>
    </header>
  )
}
