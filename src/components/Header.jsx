import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Arrow, Chevron, MailIcon, PhoneIcon, WhatsAppIcon } from './ui.jsx'
import { MOCKS } from './Mockups.jsx'
import { EMAIL, PHONE, useLang, useWaHref } from '../i18n.jsx'
import { SERVICES } from '../routes.js'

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

// The nav takes the theme of whatever section sits under it, on every page (motion or not). Sections declare
// it with data-theme; when several overlap the nav line (nested or pinned), the last in document order wins.
function useNavTheme(pathname) {
  useEffect(() => {
    const html = document.documentElement
    const els = [...document.querySelectorAll('main [data-theme], footer[data-theme]')]
    const hit = new Set()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? hit.add(e.target) : hit.delete(e.target)))
      const top = els.filter((el) => hit.has(el)).pop()
      if (top) html.classList.toggle('nav-light', top.dataset.theme === 'light')
    }, { rootMargin: '-5% 0px -94% 0px' })
    els.forEach((el) => io.observe(el))
    return () => { io.disconnect(); html.classList.remove('nav-light') }
  }, [pathname])
}

// Desktop: "Services" opens a panel with the four disciplines (pointer or keyboard focus), each with its live
// mockup that plays while the item is pointed at or focused. Escape closes it and returns focus to the link.
function MegaMenu({ active }) {
  const { t, path, key } = useLang()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const timer = useRef(0)
  const quiet = useRef(false) // focus handed back by Escape must not reopen the panel
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => () => clearTimeout(timer.current), [])
  const show = () => { clearTimeout(timer.current); setOpen(true) }
  const hide = (delay) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), delay) }
  const play = (e, on) => e.currentTarget.querySelector('.wd-mock')?.classList.toggle('on', on)
  return (
    <div
      className={`mega-wrap${open ? ' open' : ''}${active ? ' active' : ''}`}
      ref={wrap}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') show() }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') hide(180) }}
      onFocus={() => { if (quiet.current) quiet.current = false; else show() }}
      onBlur={(e) => { if (!wrap.current.contains(e.relatedTarget)) hide(0) }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        quiet.current = true
        wrap.current.querySelector('a')?.focus()
      }}
    >
      <Link to={path('services')} aria-expanded={open} aria-controls="mega" aria-current={key === 'services' ? 'page' : undefined}>
        {t.nav.services}<Chevron />
      </Link>
      <div className="mega" id="mega">
        <div className="mega-grid">
          {SERVICES.map(({ kind, key: k }) => {
            const Mock = MOCKS[kind]
            const s = t.svc[kind]
            return (
              <Link
                key={kind}
                to={path(k)}
                className={`mega-item k-${kind}`}
                aria-current={key === k ? 'page' : undefined}
                tabIndex={open ? 0 : -1}
                onPointerEnter={(e) => play(e, true)}
                onPointerLeave={(e) => play(e, false)}
                onFocus={(e) => play(e, true)}
                onBlur={(e) => play(e, false)}
              >
                <div className="wd-mock" aria-hidden="true"><Mock /></div>
                <b>{s.name}<Arrow /></b>
                <span>{s.short}</span>
              </Link>
            )
          })}
        </div>
        <div className="mega-foot">
          <span>{t.footer.tagline}</span>
          <Link to={path('services')} tabIndex={open ? 0 : -1}>{t.svcPage.all}<Arrow /></Link>
        </div>
      </div>
    </div>
  )
}

export function Nav() {
  const { t, path, key } = useLang()
  const { pathname } = useLocation()
  const waHref = useWaHref()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [sub, setSub] = useState(false)
  const navRef = useRef(null)
  const burgerRef = useRef(null)
  useNavTheme(pathname)
  const svcActive = key === 'services' || SERVICES.some((s) => s.key === key)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => { if (!open) setSub(false) }, [open])
  // Open menu: the page holds still (smooth scroll too), focus moves in and stays inside the nav,
  // Escape closes and returns focus to the burger.
  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    html.classList.add('menu-open')
    document.body.style.overflow = 'hidden'
    let lenis, dead = false
    if (html.classList.contains('fx')) {
      import('../motion/scroll.js').then((m) => { if (!dead) { lenis = m.getLenis(); lenis?.stop() } })
    }
    navRef.current.querySelector('.mmenu button')?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        burgerRef.current?.focus()
        return
      }
      if (e.key !== 'Tab') return
      const f = [...navRef.current.querySelectorAll('a[href], button')].filter((el) => el.tabIndex >= 0 && el.getClientRects().length)
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      dead = true
      html.classList.remove('menu-open')
      document.body.style.overflow = ''
      lenis?.start()
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const close = () => setOpen(false)
  // already on the home page: the logo takes you back to its very top (a Link to the same address does nothing)
  const logoClick = (e) => {
    close()
    if (key !== 'home') return
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (document.documentElement.classList.contains('fx')) {
      import('../motion/scroll.js').then(({ getLenis }) => getLenis()?.scrollTo(0, { immediate: true, force: true }))
    }
  }
  const links = [['work', t.nav.work], ['about', t.nav.about], ['contact', t.nav.contact]]
  let n = 0 // entrance order inside the mobile menu

  return (
    <nav className={`top${scrolled ? ' scrolled' : ''}${open ? ' open' : ''}`} ref={navRef}>
      <div className="wrap nav-in">
        <Link to={path('home')} className="logo" aria-label={`hyptech, ${t.nav.home}`} onClick={logoClick}>hyptech</Link>
        <div className="nav-links">
          <MegaMenu active={svcActive} />
          {links.map(([k, label]) => <NavLink key={k} to={path(k)}>{label}</NavLink>)}
        </div>
        <div className="nav-right">
          <LangSwitch />
          <button
            type="button"
            className="burger"
            aria-label={t.nav.menu}
            aria-expanded={open}
            aria-controls="mmenu"
            ref={burgerRef}
            onClick={() => setOpen((o) => !o)}
          >
            <span /><span />
          </button>
        </div>
      </div>
      <div className="mmenu" id="mmenu" inert={!open}>
        <div className="mmenu-planet planet" aria-hidden="true" />
        <ul className="mm-main">
          <li className="mm-in" style={{ '--i': n++ }}>
            <button type="button" aria-expanded={sub} aria-controls="mm-sub" onClick={() => setSub((v) => !v)}>
              {t.nav.services}<Chevron />
            </button>
            <div className={`mm-sub${sub ? ' open' : ''}`} id="mm-sub" inert={!sub}>
              <div>
                <ul>
                  {SERVICES.map(({ kind, key: k }) => (
                    <li key={k}><NavLink to={path(k)} end onClick={close}>{t.svc[kind].name}</NavLink></li>
                  ))}
                  <li><NavLink to={path('services')} end onClick={close}>{t.svcPage.all}</NavLink></li>
                </ul>
              </div>
            </div>
          </li>
          {links.map(([k, label]) => (
            <li className="mm-in" style={{ '--i': n++ }} key={k}><NavLink to={path(k)} onClick={close}>{label}</NavLink></li>
          ))}
        </ul>
        <div className="mm-contact mm-in" style={{ '--i': n++ }}>
          <a href={waHref} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />WhatsApp</a>
          <a href={`tel:${PHONE.tel}`}><PhoneIcon />{t.contact.side.phoneLabel}</a>
          <a href={`mailto:${EMAIL}`}><MailIcon />{t.contact.side.emailLabel}</a>
        </div>
      </div>
    </nav>
  )
}

// Kinetic line: words stay whole (so lines wrap cleanly), every letter animates on its own.
export function Kinetic({ text, from = 0 }) {
  let n = from
  const words = text.split(' ')
  // the space sits between the word boxes: inside an inline-block it would collapse
  return words.map((w, wi) => (
    <Fragment key={wi}>
      {wi > 0 && ' '}
      <span className="kw">
        {[...w].map((c, ci) => <span className="ch" key={ci} style={{ '--i': n++ }}><b>{c}</b></span>)}
      </span>
    </Fragment>
  ))
}

// Each letter of a .kt-g line shows its own slice of one gradient that spans the whole line.
export function sliceGradients(root) {
  root.querySelectorAll('.kt-g').forEach((line) => {
    const w = line.offsetWidth
    line.querySelectorAll('.ch').forEach((ch) => {
      const b = ch.firstChild
      const pad = parseFloat(getComputedStyle(b).paddingLeft) || 0
      b.style.setProperty('--w', w + 'px')
      b.style.setProperty('--x', -(ch.offsetLeft - pad) + 'px')
    })
  })
}

// Pinned hero, two acts on one scroll.
// 1. Horizon: a dark stage, a planet edge lit in the sunset palette, the studio line. Scrolling swells the planet
//    past the screen and the light floods in.
// 2. 3D: "we listen to your idea" holds for a beat beside a liquid blob, then dissolves while the blob
//    resolves into a precise solid and "we turn it into a product" rises.
export function Hero() {
  const { t, path } = useLang()
  const h = t.hero
  const ref = useRef(null)

  useEffect(() => {
    const root = ref.current
    const html = document.documentElement
    const fx = html.classList.contains('fx')
    // with motion the horizon opens the page and the 3D headline enters once it has gone; without, no horizon
    // no "scroll" label: if the visitor lingers on the opening scene, the scene itself lifts a little and
    // settles back, as if the page had been nudged. It stops for good at the first real scroll.
    let nudgeTimer = 0
    const stopNudge = () => {
      clearTimeout(nudgeTimer)
      root.classList.remove('hz-nudge')
      removeEventListener('scroll', stopNudge)
    }
    const on = () => {
      root.classList.add(fx ? 'hz-on' : 'on')
      if (!fx) return
      addEventListener('scroll', stopNudge, { passive: true })
      nudgeTimer = setTimeout(() => { if (window.scrollY < 8) root.classList.add('hz-nudge') }, 3200)
    }
    if (fx && window.scrollY < window.innerHeight) html.classList.add('hz-live')
    if (html.classList.contains('intro')) addEventListener('intro:done', on, { once: true })
    else requestAnimationFrame(on)

    let dead = false
    sliceGradients(root)
    const ro = new ResizeObserver(() => sliceGradients(root))
    ro.observe(root)

    // the horizon keeps living while nobody scrolls: drifting embers and a gentle pull toward the pointer
    let stopDust
    const hz = root.querySelector('.hz')
    const lean = (e) => {
      if (!html.classList.contains('hz-live')) return
      hz.style.setProperty('--px', (e.clientX / window.innerWidth - 0.5).toFixed(3))
      hz.style.setProperty('--py', (e.clientY / window.innerHeight - 0.5).toFixed(3))
    }
    if (fx) {
      import('../motion/dust.js').then(({ startDust }) => { if (!dead) stopDust = startDust(root.querySelector('.hz-dust')) })
      addEventListener('pointermove', lean, { passive: true })
    }

    // The 3D form is the heaviest thing on the page and the horizon (opaque, on top) hides it for the first
    // fifth of the scroll. So it is built once the page has settled (after the intro, when there is one) or as
    // soon as the visitor starts scrolling, and it only draws while it can be seen.
    // pacing (measured on a 640vh pin, 540vh of travel): the horizon owns the first 20%, "we listen to your idea"
    // is on screen from 15% to 58% (about 230vh: one flick of a thumb or a wheel cannot skip it), the morph runs
    // from there and "we turn it into a product" lands at 74% while the form is still settling, then holds to the end
    const H = 0.2
    const A = 0.58
    const BUILT = A + (1 - A) * 0.37 // 0.74
    const SEEN = H * 0.5 // the horizon starts to give way here
    const clamp01 = (x) => Math.min(1, Math.max(0, x))
    let scene, ctx, sceneLoad, progress = 0
    const syncScene = () => {
      scene?.setProgress(clamp01((progress - A) / (1 - A)))
      scene?.setActive?.(progress >= SEEN)
    }
    const loadScene = () => {
      sceneLoad ??= import('../motion/heroScene.js').then((three) => {
        if (dead) return
        scene = three.createHeroScene(root.querySelector('.hero3d-canvas'), { reduce: !fx })
        syncScene()
      })
    }
    const quiet = () => {
      const go = () => ('requestIdleCallback' in window ? requestIdleCallback(loadScene, { timeout: 2000 }) : setTimeout(loadScene, 300))
      if (html.classList.contains('intro')) addEventListener('intro:done', go, { once: true })
      else go()
    }
    quiet()
    if (fx) import('../motion/scroll.js').then(({ gsap }) => {
      if (dead) return
      ctx = gsap.context(() => {
        gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.7,
            onUpdate: (st) => {
              const p = (progress = st.progress)
              if (p > 0.03) loadScene()
              syncScene()
              html.classList.toggle('hz-live', p < H)
              // the type is never scrubbed: crossing a point triggers a full transition (reversed on the way
              // back), so stopping mid-scroll can never leave a line half dissolved
              root.classList.toggle('hz-gone', p > 0.03)
              root.classList.toggle('on', p > H * 0.75)
              root.classList.toggle('gone', p >= A)
              root.classList.toggle('built', p > BUILT)
            },
          },
        })
          // act 1: the planet swells past the screen and the dark gives way
          .to('.hz-planet', { scale: 2.6, yPercent: 32, duration: H, ease: 'power2.in' }, 0)
          .to('.hz', { opacity: 0, duration: 0.09 }, H - 0.09)
          .set({}, {}, 1) // pin the timeline length to 1 so its time matches scroll progress
      }, root)
    })
    return () => {
      dead = true
      ro.disconnect()
      removeEventListener('intro:done', on)
      html.classList.remove('hz-live')
      removeEventListener('pointermove', lean)
      stopNudge()
      stopDust?.()
      ctx?.revert()
      scene?.dispose()
    }
  }, [])

  return (
    <header className="hero3d" id="top" data-theme="dark" ref={ref}>
      <div className="hero3d-pin">
        <canvas className="hero3d-canvas" aria-hidden="true" />
        <div className="hero3d-orb" aria-hidden="true" data-glow />
        <div className="hz">
          <div className="hz-rise" aria-hidden="true"><div className="hz-par"><div className="hz-planet planet" /></div></div>
          <canvas className="hz-dust" aria-hidden="true" />
          <div className="hz-copy">
            <p aria-label={h.hzAria}>
              <span className="kt" aria-hidden="true"><Kinetic text={h.hz1} /></span>
              <span className="kt kt-g" aria-hidden="true"><Kinetic text={h.hz2} from={h.hz1.length} /></span>
            </p>
            <GlassLink to={path('contact')}>{t.nav.cta}</GlassLink>
          </div>
        </div>
        <div className="hero3d-copy">
          <h1 aria-label={h.aria} data-glow>
            <span className="kt kt-1" aria-hidden="true"><Kinetic text={h.l1} /></span>
            <span className="kt kt-2 kt-g" aria-hidden="true"><Kinetic text={h.l2} from={h.l1.length} /></span>
          </h1>
          <div className="hero3d-side" data-glow>
            <p>{h.sub}</p>
            <Link to={path('work')} className="btn btn-ghost">{h.cta2} <Arrow /></Link>
          </div>
          <p className="hero3d-build kt-g" aria-hidden="true" data-glow><Kinetic text={h.l3} /></p>
        </div>
      </div>
    </header>
  )
}

// The glass call to action: a soft highlight follows the pointer across it.
export function GlassLink({ to, href, children, className = '', ...rest }) {
  const move = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', ((e.clientX - b.left) / b.width) * 100 + '%')
  }
  const inner = <><span>{children}</span><Arrow /></>
  return href
    ? <a href={href} className={`glass-btn ${className}`.trim()} onPointerMove={move} {...rest}>{inner}</a>
    : <Link to={to} className={`glass-btn ${className}`.trim()} onPointerMove={move} {...rest}>{inner}</Link>
}

