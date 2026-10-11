import { Link } from 'react-router-dom'
import { Arrow, Icon, Reveal } from './ui.jsx'
import { cardMeta } from '../data.js'
import { useLang } from '../i18n.jsx'

export function Marquee() {
  const { t, path } = useLang()
  const items = [...t.marquee, ...t.marquee]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="track">
        {items.map((x, i) => <span key={i}>{x}</span>)}
      </div>
    </div>
  )
}

function Card({ c, meta, index }) {
  const onMove = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - b.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - b.top}px`)
  }
  return (
    <Reveal
      as="article"
      className={`card${meta.wide ? ' wide' : ''}`}
      delay={index % 2 ? '.08s' : undefined}
      onPointerMove={onMove}
    >
      <span className="num">{String(index + 1).padStart(2, '0')}</span>
      <div className="ico"><Icon name={meta.icon} /></div>
      <h3>{c.title}</h3>
      <p>{c.text}</p>
      <ul className="chips">{c.chips.map((x) => <li key={x}>{x}</li>)}</ul>
    </Reveal>
  )
}

export function Capabilities() {
  const { t, path } = useLang()
  const c = t.caps
  return (
    <section className="sec" id="what">
      <div className="wrap">
        <div className="sec-head">
          <Reveal>
            <span className="eyebrow">{c.eyebrow}</span>
            <h2>{c.h}<br /><span className="grad">{c.hGrad}</span></h2>
          </Reveal>
          <Reveal as="p" delay=".1s">{c.intro}</Reveal>
        </div>
        <div className="caps">
          {c.items.map((item, i) => <Card key={i} c={item} meta={cardMeta[i]} index={i} />)}
        </div>
        <Reveal className="more">
          <Link to={path('services')} className="btn btn-ghost">{t.more.services} <Arrow /></Link>
        </Reveal>
      </div>
    </section>
  )
}

export function Process() {
  const { t, path } = useLang()
  const p = t.process
  return (
    <section className="sec process" id="approach">
      <div className="wrap">
        <div className="sec-head">
          <Reveal>
            <span className="eyebrow">{p.eyebrow}</span>
            <h2>{p.h1}<br /><span className="grad">{p.hGrad}</span><br />{p.h3}</h2>
          </Reveal>
          <Reveal as="p" delay=".1s">{p.intro}</Reveal>
        </div>
        <div className="steps">
          {p.steps.map(([title, text], i) => (
            <Reveal key={i} className="step" delay={i ? `${i * 0.08}s` : undefined}>
              <div className="n">{String(i + 1).padStart(2, '0')}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="more">
          <Link to={path('about')} className="btn btn-ghost">{t.more.about} <Arrow /></Link>
        </Reveal>
      </div>
    </section>
  )
}

export function Products() {
  const { t, path } = useLang()
  const p = t.products
  return (
    <section className="sec" id="build">
      <div className="wrap build">
        <div>
          <Reveal as="span" className="eyebrow">{p.eyebrow}</Reveal>
          <Reveal as="h2" delay=".1s">{p.h} <span className="grad">{p.hGrad}</span></Reveal>
        </div>
        <ul>
          {p.items.map((x) => <Reveal as="li" key={x}>{x}</Reveal>)}
          <li className="more-li"><Link to={path('services')}>{p.more} →</Link></li>
        </ul>
      </div>
    </section>
  )
}

export function Philosophy() {
  const { t, path } = useLang()
  const p = t.phil
  return (
    <section className="sec phil">
      <div className="wrap">
        <Reveal as="span" className="eyebrow">{p.eyebrow}</Reveal>
        <Reveal as="blockquote" delay=".1s">
          {p.q1}<br />{p.q2}<br /><span className="grad">{p.qGrad}</span>
        </Reveal>
        <Reveal as="p" delay=".2s">{p.text}</Reveal>
      </div>
    </section>
  )
}

export function Audience() {
  const { t, path } = useLang()
  const w = t.who
  return (
    <section className="sec" id="who" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Reveal className="sec-title" style={{ textAlign: 'center', marginBottom: 50 }}>
          <span className="eyebrow">{w.eyebrow}</span>
          <h2 style={{ fontSize: 'clamp(36px,5vw,72px)', marginTop: 20 }}>
            {w.h} <span className="grad">{w.hGrad}</span>
          </h2>
        </Reveal>
        <div className="who">
          {w.items.map((x) => <Reveal as="span" key={x}>{x}</Reveal>)}
        </div>
      </div>
    </section>
  )
}
