import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { DarkHero } from '../components/DarkHero.jsx'
import { GlassLink } from '../components/Header.jsx'
import { MOCKS } from '../components/Mockups.jsx'
import { MakeList } from '../components/MakeList.jsx'
import { SIGNATURES } from '../components/Signatures.jsx'
import { Finale, ServiceCard, usePlayInView } from '../components/Sections.jsx'
import { WorkCard } from '../components/WorkCard.jsx'
import { Arrow, Reveal } from '../components/ui.jsx'
import { workMeta } from '../data.js'
import { useLang } from '../i18n.jsx'
import { SERVICES } from '../routes.js'

// The discipline's own mockup, large, beside the headline: it plays as the page opens and keeps replaying
// while it is on screen, and leans toward the pointer.
function HeroMock({ kind }) {
  const Mock = MOCKS[kind]
  const ref = useRef(null)
  useEffect(() => {
    const stage = ref.current
    const mock = stage.querySelector('.wd-mock')
    const still = !document.documentElement.classList.contains('fx')
    let timer = 0, visible = true
    const cycle = (on) => {
      mock.classList.toggle('on', on)
      if (still) return
      timer = setTimeout(() => { if (visible) cycle(!on) }, on ? 6200 : 1400)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      clearTimeout(timer)
      if (visible) timer = setTimeout(() => cycle(true), 700)
    })
    io.observe(stage)
    return () => { io.disconnect(); clearTimeout(timer) }
  }, [kind])
  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--ry', ((e.clientX - b.left) / b.width - 0.5) * 18 + 'deg')
    e.currentTarget.style.setProperty('--rx', ((e.clientY - b.top) / b.height - 0.5) * -12 + 'deg')
  }
  const rest = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }
  return (
    <div className={`svc-stage k-${kind}`} ref={ref} onPointerMove={tilt} onPointerLeave={rest} aria-hidden="true" data-glow>
      <div className="wd-mock"><Mock /></div>
    </div>
  )
}

// How the work comes together for this discipline: four steps on one line that draws itself in once.
function FlowSteps({ title, steps }) {
  return (
    <section className="fl" data-theme="dark">
      <div className="wrap">
        <Reveal as="h2" className="fl-title">{title}</Reveal>
        <Reveal as="ol" className="fl-steps" delay=".1s">
          {steps.map(([name, text], i) => (
            <li key={name} style={{ '--n': i }}>
              <span className="fl-dot" aria-hidden="true" />
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

export default function ServicePage({ kind }) {
  const { t, path } = useLang()
  const s = t.svc[kind]
  const sp = t.svcPage
  const Sig = SIGNATURES[kind]
  const works = t.work.items.map((item, i) => ({ item, meta: workMeta[i] })).filter(({ item }) => item.cat === kind)
  const others = SERVICES.filter((x) => x.kind !== kind)
  const othersRef = useRef(null)
  usePlayInView(othersRef)

  return (
    <main id="main" tabIndex={-1} className={`svc-page svc-${kind}`}>
      <DarkHero
        title={s.h1}
        topic={s.title}
        lede={s.lede}
        crumbs={{ label: sp.crumbs, items: [[path('services'), sp.crumbs]], current: s.name }}
        aside={<HeroMock kind={kind} />}
      >
        <GlassLink to={path('contact')}>{t.nav.cta}</GlassLink>
      </DarkHero>

      <Sig sig={s.sig} />

      <MakeList kind={kind} title={sp.make} items={s.make} />

      <FlowSteps title={sp.flow} steps={s.flow} />

      {works.length > 0 && (
        <section className="rw" data-theme="dark">
          <div className="wrap">
            <div className="rw-head">
              <Reveal as="h2">{sp.work}</Reveal>
              <Reveal delay=".1s"><Link to={path('work')} className="btn btn-ghost">{t.nav.work} <Arrow /></Link></Reveal>
            </div>
            <div className={`rw-grid n${works.length}`}>
              {works.map(({ item, meta }) => <Reveal key={item.title}><WorkCard item={item} meta={meta} w={t.work} /></Reveal>)}
            </div>
          </div>
        </section>
      )}

      <section className="ot" data-theme="light" ref={othersRef}>
        <div className="wrap">
          <div className="ot-head">
            <h2>{sp.others}</h2>
            <Link to={path('services')} className="btn btn-ghost">{sp.all} <Arrow /></Link>
          </div>
          <div className="ot-grid">
            {others.map(({ kind: k, key }) => (
              <ServiceCard key={k} kind={k} to={path(key)} title={t.svc[k].name} text={t.svc[k].short} more={sp.explore} />
            ))}
          </div>
        </div>
      </section>

      <Finale />
    </main>
  )
}
