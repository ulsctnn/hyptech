import { useState } from 'react'

// "What we make": a typographic list, not a grid of cards. Pointing at a line shows its preview in the panel
// beside it; on touch screens every line carries its own small preview instead. Every line's text is always
// readable, so the previews stay decoration (nothing here needs focus).
// The previews are drawn shapes, one small scene per kind of product (decorative, aria-hidden).

const V = {
  calendar: () => <div className="v v-cal">{Array.from({ length: 28 }, (_, i) => <i key={i} className={[3, 9, 16, 22].includes(i) ? 'on' : ''} />)}</div>,
  post: () => <div className="v v-post"><div><span /><b /></div><div className="v-img" /><div><i className="v-heart" /><i /><i /></div></div>,
  clock: () => <div className="v v-rows">{[0, 1, 2].map((i) => <div key={i} className={i ? '' : 'on'}><em /><b /><i /></div>)}</div>,
  flow: () => <div className="v v-flow"><i /><u /><i /><u /><i /><span /></div>,
  chart: () => <div className="v v-chart"><div>{[40, 62, 48, 80, 66, 92].map((h, i) => <i key={i} style={{ '--h': h / 100 }} />)}</div><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 34 C18 30 26 20 40 22 S70 8 100 4" /></svg></div>,
  page: () => <div className="v v-page"><div className="v-bar"><i /><i /><i /></div><div className="v-hero" /><div className="v-cards"><i /><i /><i /></div></div>,
  landing: () => <div className="v v-page v-landing"><div className="v-bar"><i /><i /><i /></div><b /><b /><em /></div>,
  shop: () => <div className="v v-shop">{[0, 1, 2, 3].map((i) => <div key={i}><span /><b /><i /></div>)}<em>2</em></div>,
  masonry: () => <div className="v v-mason"><div><i /><i /></div><div><i /><i /></div><div><i /><i /></div></div>,
  orb: () => <div className="v v-orb"><span /><i /></div>,
  dash: () => <div className="v v-dash"><div className="v-side"><b /><i /><i /><i /></div><div><div className="v-kpi"><i /><i /><i /></div><div className="v-bars">{[30, 55, 42, 70, 60, 86].map((h, i) => <i key={i} style={{ '--h': h / 100 }} />)}</div></div></div>,
  phone: () => <div className="v v-phone"><div><span /><b /><i /><i /><i /></div></div>,
  chat: () => <div className="v v-chat"><i /><i className="me" /><i /><i className="me" /></div>,
  list: () => <div className="v v-list">{[0, 1, 2, 3].map((i) => <div key={i}><span /><b /><em className={i % 2 ? '' : 'ok'} /></div>)}</div>,
  twin: () => <div className="v v-twin"><div className="v-phone"><div><span /><b /><i /><i /></div></div><div className="v-phone"><div><span /><b /><i /><i /></div></div></div>,
  doc: () => <div className="v v-doc"><div><b /><i /><i /><i /><i /></div><span className="v-spark" /><i className="me" /></div>,
  agent: () => <div className="v v-agent">{[0, 1, 2].map((i) => <div key={i}><em /><b /></div>)}</div>,
  pay: () => <div className="v v-pay"><div><span /><b /><i /></div><em /></div>,
}

// which scene illustrates which line, per discipline (same order as the copy's make lists)
const SCENES = {
  social: ['calendar', 'post', 'clock', 'flow', 'chart'],
  web: ['page', 'landing', 'shop', 'masonry', 'orb', 'dash'],
  mobile: ['phone', 'calendar', 'shop', 'chat', 'list', 'twin'],
  software: ['dash', 'list', 'flow', 'chat', 'doc', 'agent', 'pay', 'flow'],
}

export function MakeList({ kind, title, items }) {
  const [cur, setCur] = useState(0)
  const scenes = SCENES[kind]
  return (
    <section className="mk-sec" data-theme="light">
      <div className="wrap mk-in">
        <h2 className="mk-title">{title}</h2>
        <div className="mk-body">
          <ul className="mk-list">
            {items.map(([name, text], i) => {
              const Scene = V[scenes[i]]
              return (
                <li key={name} className={i === cur ? 'on' : ''} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setCur(i) }}>
                  <div className="mk-thumb" aria-hidden="true"><Scene /></div>
                  <div className="mk-txt">
                    <h3>{name}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="mk-panel" aria-hidden="true">
            {items.map(([name], i) => {
              const Scene = V[scenes[i]]
              return <div key={name} className={`mk-view${i === cur ? ' on' : ''}`}><Scene /></div>
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
