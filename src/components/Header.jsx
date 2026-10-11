import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Arrow, Reveal, ShaderCanvas } from './ui.jsx'
import { useLang } from '../i18n.jsx'

function LangSwitch() {
  const { lang, setLang } = useLang()
  return (
    <div className="lang" role="group" aria-label={lang === 'tr' ? 'Dil' : 'Language'}>
      {['tr', 'en'].map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          className={lang === l ? 'on' : ''}
          aria-label={l === 'tr' ? 'Türkçe' : 'English'}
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
  const { t, path } = useLang()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const burgerRef = useRef(null)
  const linksRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    setOpen(false)
  }, [pathname])
  // Open menu: lock page scroll, move focus into it, Escape closes and returns focus to the burger.
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    linksRef.current?.querySelector('a')?.focus()
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      burgerRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const links = [
    [path('services'), t.nav.services],
    [path('work'), t.nav.work],
    [path('about'), t.nav.about],
    [path('contact'), t.nav.contact],
  ]

  return (
    <nav className={`${scrolled || open ? 'scrolled' : ''} ${open ? 'open' : ''}`.trim()}>
      <div className="wrap nav-in">
        <Link to={path('home')} className="logo" aria-label="hyptech" onClick={() => setOpen(false)}>hyptech</Link>
        <div className="nav-links" id="mnav" ref={linksRef}>
          {links.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}
          <Link to={path('contact')} className="btn btn-sunset menu-cta" onClick={() => setOpen(false)}>{t.nav.cta}</Link>
        </div>
        <div className="nav-right">
          <LangSwitch />
          <Link to={path('contact')} className="btn btn-light nav-cta">{t.nav.cta}</Link>
          <button
            type="button"
            className="burger"
            aria-label={t.nav.menu}
            aria-expanded={open}
            aria-controls="mnav"
            ref={burgerRef}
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
  const { t, path } = useLang()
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
          <p className="hero-lede">{h.sub}</p>
          <div className="hero-actions">
            <Link to={path('contact')} className="btn btn-light">{h.cta1} <Arrow /></Link>
            <Link to={path('work')} className="btn btn-ghost">{h.cta2}</Link>
          </div>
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
