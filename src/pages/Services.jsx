import { PageHero } from '../components/Header.jsx'
import { Cta } from '../components/Footer.jsx'
import { Reveal } from '../components/ui.jsx'
import { useLang, usePageTitle } from '../i18n.jsx'

export default function Services() {
  const { t } = useLang()
  const s = t.services
  usePageTitle(t.nav.services, 'services')
  return (
    <main id="main" tabIndex={-1}>
      <PageHero eyebrow={s.eyebrow} title={s.title} titleGrad={s.titleGrad} intro={s.intro} />
      <section className="sec svc-wrap">
        <div className="wrap">
          {s.items.map((it, i) => (
            <div className="svc" key={i}>
              <Reveal className="svc-main">
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <h2>{it.title}</h2>
                <p className="svc-tag">{it.tag}</p>
                <p>{it.text}</p>
              </Reveal>
              <Reveal className="svc-list" delay=".1s">
                <h3>{s.includes}</h3>
                <ul>{it.list.map((x) => <li key={x}>{x}</li>)}</ul>
              </Reveal>
            </div>
          ))}
        </div>
      </section>
      <Cta />
    </main>
  )
}
