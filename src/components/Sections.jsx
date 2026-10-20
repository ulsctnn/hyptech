import { Fragment, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Arrow, Reveal } from './ui.jsx'
import { MOCKS } from './Mockups.jsx'
import { GlassLink } from './Header.jsx'
import { EMAIL, useLang } from '../i18n.jsx'
import { SERVICES } from '../routes.js'
import { useFx } from '../motion/useFx.js'

const pad = (n) => String(n).padStart(2, '0')

// The night sky behind every dark section: a starfield that drifts up as you scroll down and soft sunset
// light. On the home page a comet travels with your progress through the page; it never crosses type or
// another light (it fades wherever [data-glow] content or the 3D form sits). White islands simply cover it.
export function World({ comet = false }) {
  const ref = useRef(null)

  const sky = useRef(null)
  // one sky for the whole visit (it never reshuffles between pages); only the comet comes and goes
  useEffect(() => {
    let dead = false
    const reduce = !document.documentElement.classList.contains('fx')
    import('../motion/starfield.js').then(({ startStarfield }) => {
      if (dead) return
      sky.current = startStarfield(ref.current.querySelector('.world-stars'), { reduce })
      sky.current.setComet(comet && !reduce)
    })
    return () => { dead = true; sky.current?.stop() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // the comet is motion for its own sake: a reduced-motion visit gets the still sky only
  useEffect(() => {
    sky.current?.setComet(comet && document.documentElement.classList.contains('fx'))
  }, [comet])

  useFx(ref, (gsap) => {
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1.2 } })
      .to('.orb-a', { xPercent: 70, yPercent: 55, scale: 1.35 }, 0)
      .to('.orb-b', { xPercent: -80, yPercent: -20, scale: 0.75 }, 0)
      .to('.orb-c', { xPercent: 40, yPercent: -70, scale: 1.4 }, 0)
  })

  return (
    <div className="world" ref={ref} aria-hidden="true">
      <i className="orb orb-a" />
      <i className="orb orb-b" />
      <i className="orb orb-c" />
      <canvas className="world-stars" />
    </div>
  )
}

// Two bands of the four disciplines drifting slowly on their own, in opposite directions. The top band
// is lit by a sunset that stays fixed to the middle of the screen: each word glows as it passes through it.
export function Band() {
  const { t } = useLang()
  const ref = useRef(null)
  const words = SERVICES.map(({ kind }) => t.svc[kind].name)
  const row = [...words, ...words, ...words]

  useFx(ref, (gsap, ScrollTrigger, el) => {
    const a = el.querySelector('.band-a .band-track')
    const b = el.querySelector('.band-b .band-track')
    const lit = [...a.querySelectorAll('.band-w')]
    // layout is read once (and on resize), never per frame: each word's place on screen is its own offset
    // plus the track's drift, so the sunset slice behind it is pure arithmetic
    let offs = [], width = 1
    const measure = () => { offs = lit.map((w) => w.offsetLeft); width = a.scrollWidth }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(a)
    const coarse = matchMedia('(pointer: coarse)').matches
    const st = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top' })
    let x = 0, last = 0
    const tick = (time) => {
      if (!st.isActive) { last = time; return }
      if (coarse && time - last < 0.032) return // phones: 30fps is plenty for a slow drift
      const dt = Math.min(0.1, time - last) * 1000
      last = time
      // each track holds three copies of the row: drift one copy's width, then wrap seamlessly
      x = (x + dt * 0.0011) % (100 / 3)
      const pa = (-x / 100) * width
      const pb = ((x - 100 / 3) / 100) * width
      a.style.transform = `translate3d(${pa}px,0,0)`
      b.style.transform = `translate3d(${pb}px,0,0)`
      for (let i = 0; i < lit.length; i++) lit[i].style.backgroundPosition = `${-(pa + offs[i])}px 0`
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); ro.disconnect() }
  })

  const track = (key) => (
    <div className="band-track">
      {row.map((w, i) => (
        <Fragment key={key + i}>
          <span className="band-w">{w}</span>
          <i className="band-star" />
        </Fragment>
      ))}
    </div>
  )
  return (
    <section className="band" data-theme="dark" aria-label={words.join(', ')} ref={ref}>
      <div className="band-row band-a" aria-hidden="true" data-glow>{track('a')}</div>
      <div className="band-row band-b" aria-hidden="true" data-glow>{track('b')}</div>
    </section>
  )
}

// One discipline as a door to its own page: the mockup plays while the card is pointed at, focused, or (on
// touch screens) in view, and the card leans toward the pointer.
export function ServiceCard({ kind, to, title, text, more, className = '' }) {
  const Mock = MOCKS[kind]
  const mock = (e) => e.currentTarget.querySelector('.wd-mock')
  const enter = (e) => { if (e.pointerType === 'mouse') mock(e).classList.add('on') }
  const leave = (e) => {
    if (e.pointerType !== 'mouse') return
    const card = e.currentTarget
    mock(e).classList.remove('on')
    card.style.setProperty('--rx', '0deg')
    card.style.setProperty('--ry', '0deg')
  }
  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--ry', ((e.clientX - b.left) / b.width - 0.5) * 16 + 'deg')
    e.currentTarget.style.setProperty('--rx', ((e.clientY - b.top) / b.height - 0.5) * -12 + 'deg')
  }
  return (
    <Link
      to={to}
      className={`wd-card wd-${kind} ${className}`.trim()}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onPointerMove={tilt}
      onFocus={(e) => mock(e).classList.add('on')}
      onBlur={(e) => mock(e).classList.remove('on')}
    >
      <div className="wd-mock" aria-hidden="true"><Mock /></div>
      <h3>{title}<span className="wd-go" aria-hidden="true"><span>{more}</span><Arrow /></span></h3>
      {text && <p>{text}</p>}
    </Link>
  )
}

// on touch screens there is no hover: a card's mockup plays while the card is well inside the screen
export function usePlayInView(ref) {
  useEffect(() => {
    if (!matchMedia('(hover: none)').matches) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.querySelector('.wd-mock')?.classList.toggle('on', e.isIntersecting)),
      { threshold: 0.6 },
    )
    ref.current.querySelectorAll('.wd-card').forEach((card) => io.observe(card))
    return () => io.disconnect()
  }, [ref])
}

// What we do: light and still. The headline sets the idea in two weights, the four disciplines sit side
// by side, each one the way into its own page.
export function WhatWeDo() {
  const { t, path } = useLang()
  const c = t.caps
  const ref = useRef(null)
  usePlayInView(ref)

  return (
    <section className="wd" id="what" data-theme="light" ref={ref}>
      <div className="wd-in">
        <div className="wd-head">
          <h2 className="wd-title"><span>{c.t1}</span> {c.t2}</h2>
          <div className="wd-lede">
            <Link to={path('services')} className="btn btn-ghost">{t.more.services} <Arrow /></Link>
          </div>
        </div>
        <div className="wd-grid">
          {c.items.map((it) => (
            <ServiceCard key={it.kind} kind={it.kind} to={path(SERVICES.find((s) => s.kind === it.kind).key)} title={it.title} text={it.text} more={t.svcPage.explore} />
          ))}
        </div>
      </div>
    </section>
  )
}

// The product being built, one stage per step: a brief being written, a wireframe that draws itself, the
// blocks filling in, the page going live in a browser, then its numbers climbing.
function Build() {
  return (
    <div className="pb" aria-hidden="true">
      <div className="pb-screen">
        <div className="pb-chrome"><i /><i /><i /><span /></div>
        <div className="pb-page">
          <svg className="pb-wire" viewBox="0 0 100 100" preserveAspectRatio="none">
            <rect x="6" y="9" width="88" height="12" rx="2" pathLength="1" />
            <rect x="6" y="27" width="88" height="33" rx="3" pathLength="1" />
            <rect x="6" y="66" width="28" height="26" rx="3" pathLength="1" />
            <rect x="36" y="66" width="28" height="26" rx="3" pathLength="1" />
            <rect x="66" y="66" width="28" height="26" rx="3" pathLength="1" />
          </svg>
          <div className="pb-blk pb-nav"><b /><i /><i /><i /></div>
          <div className="pb-blk pb-hero"><b /><b /><u /></div>
          {[0, 1, 2].map((k) => (
            <div className={`pb-blk pb-card pb-c${k}`} key={k}>
              <b /><i />
              <div className="pb-bars">{[0.38, 0.62, 0.5, 0.84].map((h, j) => <span key={j} style={{ '--h': h, '--j': j }} />)}</div>
            </div>
          ))}
          <div className="pb-brief">
            {[78, 94, 52].map((w, k) => <div key={k}><i style={{ '--w': w + '%', '--n': k }} />{k === 2 && <u />}</div>)}
          </div>
        </div>
        <span className="pb-live"><i /></span>
      </div>
    </div>
  )
}

// a section with its own light (the build, the rising planet) gets the stage: the comet steps aside meanwhile
function stepAside(ScrollTrigger, el) {
  ScrollTrigger.create({
    trigger: el, start: 'top 70%', end: 'bottom 30%',
    onToggle: (s) => document.documentElement.classList.toggle('no-comet', s.isActive),
  })
  return () => document.documentElement.classList.remove('no-comet')
}

// Approach: dark and pinned. The headline is the five steps; as the page moves, the product on screen
// is built stage by stage and the matching verb lights up. Each stage plays in full once reached.
export function Process() {
  const { t, path } = useLang()
  const p = t.process
  const ref = useRef(null)
  const verbs = [p.h1, p.hGrad, p.h3].join(' ').split(' ')

  useFx(ref, (gsap, ScrollTrigger, el) => {
    const descs = [...el.querySelectorAll('.pp-desc li')]
    const words = [...el.querySelectorAll('.pp-verb')]
    const n = descs.length
    let cur = -1
    const show = (i) => {
      if (i === cur) return
      cur = i
      for (let k = 1; k < n; k++) el.classList.toggle('s' + k, i >= k)
      descs.forEach((d, k) => d.classList.toggle('on', k === i))
      words.forEach((w, k) => { w.classList.toggle('on', k === i); w.classList.toggle('done', k < i) })
    }
    show(0)
    ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => show(Math.min(n - 1, Math.floor(s.progress * n))),
    })
    return stepAside(ScrollTrigger, el)
  })

  return (
    <section className="pp" id="approach" data-theme="dark" ref={ref}>
      <div className="pp-pin">
        <div className="wrap pp-head">
          <h2 className="pp-title">
            {verbs.map((v, i) => <Fragment key={i}>{i ? ' ' : null}<span className="pp-verb">{v}</span></Fragment>)}
          </h2>
        </div>
        <div className="wrap pp-body">
          <Build />
          <div className="pp-side">
            <ol className="pp-desc">
              {p.steps.map(([title, text], i) => (
                <li key={i}><b>{pad(i + 1)}</b><h3>{title}</h3><p>{text}</p></li>
              ))}
            </ol>
            <Link to={path('about')} className="btn btn-ghost pp-more">{t.more.about} <Arrow /></Link>
          </div>
        </div>
      </div>
    </section>
  )
}

const words = (text, cls, line = 0) => text.split(' ').map((w, i) => (
  <span className={cls ? `w ${cls}` : 'w'} style={{ '--i': line * 2 + i }} key={i}>{w} </span>
))

// Philosophy: light and pinned. The statement focuses word by word as the section arrives; while it is read,
// the sunset halo behind it turns and opens with the scroll until it frames the whole screen, so the pinned
// stretch always has something moving and hands over to the closing scene.
export function Philosophy() {
  const { t } = useLang()
  const p = t.phil
  const ref = useRef(null)
  useFx(ref, (gsap, ScrollTrigger, el) => {
    // the words are never scrubbed (stopping mid-scroll must not leave them half blurred): once the section is
    // well on screen they focus one after another in full; only the halo follows the scroll
    ScrollTrigger.create({ trigger: el, start: 'top 55%', onToggle: (s) => el.classList.toggle('in', s.isActive || s.progress > 0) })
    // on a portrait phone only the ring's top and bottom arcs show, and growing pushes them behind the nav and off
    // the screen: there it only breathes (.82 to .98, sized in styles.css) and keeps turning
    const portrait = matchMedia('(max-aspect-ratio:4/5)').matches
    gsap.fromTo('.phx-halo', { rotate: -40, scale: portrait ? 0.82 : 0.85, opacity: 0.45 }, {
      rotate: 120, scale: portrait ? 0.98 : 1.55, opacity: 0.7, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    })
  })
  return (
    <section className="phx" data-theme="light" ref={ref}>
      <div className="phx-pin">
        <div className="phx-halo" aria-hidden="true" />
        <div className="phx-in">
          <blockquote>{words(p.q1, '', 0)}<br />{words(p.q2, '', 1)}<br />{words(p.qGrad, 'grad', 2)}</blockquote>
          <p className="phx-text">{p.text}</p>
          <p className="phx-text phx-text-2">{t.caps.intro}</p>
        </div>
      </div>
    </section>
  )
}

// Closing scene on every page: the hero's planet comes back, rising from the bottom like a sunrise under
// the call to action.
export function Finale() {
  const { t, path } = useLang()
  const ref = useRef(null)
  useFx(ref, (gsap, ScrollTrigger, el) => {
    gsap.fromTo('.fin-planet', { yPercent: 35 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true },
    })
    return stepAside(ScrollTrigger, el)
  })
  return (
    <section className="fin" id="contact" data-theme="dark" ref={ref}>
      <div className="fin-planet planet" aria-hidden="true" />
      <div className="wrap fin-in">
        <Reveal as="h2">{t.cta.h1} <span className="grad">{t.cta.h2}</span></Reveal>
        <Reveal as="p" delay=".1s">{t.cta.text}</Reveal>
        <Reveal className="fin-actions" delay=".2s">
          <GlassLink to={path('contact')}>{t.nav.cta}</GlassLink>
          <a href={`mailto:${EMAIL}`} className="btn btn-ghost">{EMAIL}</a>
        </Reveal>
      </div>
    </section>
  )
}
