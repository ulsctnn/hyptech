import { PageHero } from '../components/Header.jsx'
import { Reveal } from '../components/ui.jsx'
import { ANALYTICS } from '../analytics.js'
import { useLang } from '../i18n.jsx'

export default function Privacy() {
  const { t } = useLang()
  const p = t.privacy
  // The analytics paragraph only appears once the analytics service is actually switched on.
  const sections = ANALYTICS.umamiId ? [...p.sections, p.analytics] : p.sections
  return (
    <main id="main" tabIndex={-1}>
      <PageHero eyebrow={p.eyebrow} title={p.title} titleGrad={p.titleGrad} intro={p.intro} />
      <section className="sec">
        <div className="wrap prose">
          {sections.map((s) => (
            <Reveal key={s.h}>
              <h2>{s.h}</h2>
              {s.p.map((x) => <p key={x}>{x}</p>)}
              {s.ul && <ul>{s.ul.map((x) => <li key={x}>{x}</li>)}</ul>}
            </Reveal>
          ))}
          <p className="prose-date">{p.updated}</p>
        </div>
      </section>
    </main>
  )
}
