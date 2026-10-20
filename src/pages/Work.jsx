import { useState } from 'react'
import { DarkHero } from '../components/DarkHero.jsx'
import { Finale } from '../components/Sections.jsx'
import { WorkCard } from '../components/WorkCard.jsx'
import { workMeta } from '../data.js'
import { useLang } from '../i18n.jsx'

export default function Work() {
  const { t } = useLang()
  const w = t.work
  const [filter, setFilter] = useState('all')

  const items = w.items.map((item, i) => ({ item, meta: workMeta[i] }))
  // only the categories that actually have work in them become filters
  const cats = ['all', ...new Set(w.items.map((x) => x.cat))]
  const count = (key) => (key === 'all' ? items.length : items.filter(({ item }) => item.cat === key).length)
  const shown = items.filter(({ item }) => filter === 'all' || item.cat === filter)

  return (
    <main id="main" tabIndex={-1} className="work-page">
      <DarkHero title={[w.title, w.titleGrad]} lede={w.intro} />
      <section className="wk-sec" data-theme="dark">
        <div className="wrap">
          <div className="wk-filters" role="group" aria-label={w.filterLabel}>
            {cats.map((key) => (
              <button key={key} type="button" className={filter === key ? 'on' : ''} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {w.filters[key]}<span>{count(key)}</span>
              </button>
            ))}
          </div>
          {/* keyed by the filter: a new selection re-enters as a set, through the same blur as everything else */}
          <div className="wk-grid" key={filter}>
            {shown.map(({ item, meta }, i) => (
              <div className="wk-cell" style={{ '--n': i }} key={item.title}>
                <WorkCard item={item} meta={meta} w={w} eager={i < 2} Heading="h2" sizes="(max-width:760px) 100vw, 50vw" />
              </div>
            ))}
          </div>
        </div>
      </section>
      <Finale />
    </main>
  )
}
