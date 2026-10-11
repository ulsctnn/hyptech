import { PageHero } from '../components/Header.jsx'
import { Reveal } from '../components/ui.jsx'
import { ANALYTICS } from '../analytics.js'
import { useLang } from '../i18n.jsx'

export default function Privacy() {
  const { t } = useLang()
  const p = t.privacy
  // Cloudflare Web Analytics is injected by Cloudflare itself, so its paragraph is always shown.
  // The click-counting sentence is added only once Umami is actually switched on.
  const analytics = ANALYTICS.umamiId ? { ...p.analytics, p: [...p.analytics.p, ...p.analyticsClicks.p] } : p.analytics
  const sections = [...p.sections, analytics]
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
