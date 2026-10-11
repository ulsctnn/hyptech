import { useState } from 'react'
import { PageHero } from '../components/Header.jsx'
import { Cta } from '../components/Footer.jsx'
import { Reveal } from '../components/ui.jsx'
import { workMeta } from '../data.js'
import { useLang, usePageTitle } from '../i18n.jsx'

function Card({ item, meta, w, first }) {
  const body = (
    <>
      <div className="thumb">
        <img
          src={`${meta.img}-640.webp`}
          srcSet={`${meta.img}-640.webp 640w, ${meta.img}-1280.webp 1280w`}
          sizes="(max-width:700px) 100vw, 50vw"
          width="1280" height="800" alt={item.title} decoding="async"
          loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined}
          style={meta.pos ? { objectPosition: meta.pos } : undefined}
        />
        <span className={`badge ${item.status}`}>{item.status === 'live' ? w.live : w.dev}</span>
      </div>
      <div className="work-body">
        <span className="cat">{w.filters[item.cat]}</span>
        <h3>{item.title}</h3>
        <p>{item.text}</p>
        {meta.url && <span className="visit">{meta.host} ↗</span>}
      </div>
    </>
  )
  return (
    <Reveal as="article" className="work-card">
      {meta.url
        ? <a href={meta.url} target="_blank" rel="noopener noreferrer" aria-label={`${w.visit}: ${item.title}`}>{body}</a>
        : <div className="work-static">{body}</div>}
    </Reveal>
  )
}

export default function Work() {
  const { t } = useLang()
  const w = t.work
  usePageTitle(t.nav.work, 'work')
  const [filter, setFilter] = useState('all')

  const items = w.items.map((item, i) => ({ item, meta: workMeta[i] }))
  const cats = ['all', ...new Set(w.items.map((x) => x.cat))]
  const shown = items.filter(({ item }) => filter === 'all' || item.cat === filter)

  return (
    <main>
      <PageHero eyebrow={w.eyebrow} title={w.title} titleGrad={w.titleGrad} intro={w.intro} />
      <section className="sec work-wrap">
        <div className="wrap">
          <div className="filters" role="group">
            {cats.map((key) => (
              <button
                key={key}
                type="button"
                className={filter === key ? 'on' : ''}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {w.filters[key]}
              </button>
            ))}
          </div>

          <div className="work-grid">
            {shown.map(({ item, meta }, i) => <Card key={item.title} item={item} meta={meta} w={w} first={i === 0} />)}
          </div>
        </div>
      </section>
      <Cta />
    </main>
  )
}
