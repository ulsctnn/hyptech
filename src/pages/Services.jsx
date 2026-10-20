import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { DarkHero } from '../components/DarkHero.jsx'
import { MOCKS } from '../components/Mockups.jsx'
import { Finale } from '../components/Sections.jsx'
import { Arrow, Reveal } from '../components/ui.jsx'
import { useLang } from '../i18n.jsx'
import { SERVICES } from '../routes.js'

const pad = (n) => String(n).padStart(2, '0')

// One discipline as a wide door: its live mockup on one side, its name, line and first products on the other.
// The whole row is the link; the mockup plays while the row is pointed at, focused or (touch) in view.
function Door({ kind, to, s, more, flip }) {
  const Mock = MOCKS[kind]
  const ref = useRef(null)
  const play = (on) => ref.current.querySelector('.wd-mock').classList.toggle('on', on)
  return (
    <Reveal className={`door${flip ? ' flip' : ''}`}>
      <Link
        to={to}
        ref={ref}
        className={`door-in k-${kind}`}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') play(true) }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') play(false) }}
        onFocus={() => play(true)}
        onBlur={() => play(false)}
      >
        <div className="wd-mock" aria-hidden="true"><Mock /></div>
        <div className="door-copy">
          <h2>{s.name}</h2>
          <p>{s.short}</p>
          <ul>{s.make.slice(0, 4).map(([name]) => <li key={name}>{name}</li>)}</ul>
          <span className="door-go">{more}<Arrow /></span>
        </div>
      </Link>
    </Reveal>
  )
}

export default function Services() {
  const { t, path } = useLang()
  const s = t.services
  const p = t.process
  return (
    <main id="main" tabIndex={-1} className="svc-hub">
      <DarkHero title={[s.title, s.titleGrad]} lede={s.intro} />

      <section className="doors" data-theme="dark">
        <div className="wrap">
          {SERVICES.map(({ kind, key }, i) => (
            <Door key={kind} kind={kind} to={path(key)} s={t.svc[kind]} more={t.svcPage.explore} flip={i % 2 === 1} />
          ))}
        </div>
      </section>

      <section className="steps5" data-theme="light">
        <div className="wrap">
          <Reveal as="h2">{p.title}</Reveal>
          <ol>
            {p.steps.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={`${i * 0.07}s`}>
                <b>{pad(i + 1)}</b>
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="steps5-more"><Link to={path('about')} className="btn btn-ghost">{t.more.about} <Arrow /></Link></Reveal>
        </div>
      </section>

      <Finale />
    </main>
  )
}
