import { DarkHero } from '../components/DarkHero.jsx'
import { useLang } from '../i18n.jsx'

// A reading surface: a white island with a comfortable measure, and the section list beside it on wide screens.
export default function Privacy() {
  const { t } = useLang()
  const p = t.privacy
  const sections = [...p.sections, p.analytics].map((s, i) => ({ ...s, id: `s${i + 1}` }))
  return (
    <main id="main" tabIndex={-1} className="privacy-page">
      <DarkHero title={[p.title, p.titleGrad]} lede={p.intro} className="dh-short" />
      <section className="pv" data-theme="light">
        <div className="wrap pv-in">
          <nav className="pv-toc" aria-label={p.toc}>
            <h2>{p.toc}</h2>
            <ol>{sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.h}</a></li>)}</ol>
          </nav>
          <article className="pv-body">
            {sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
                <h2 id={`${s.id}-h`}>{s.h}</h2>
                {s.p.map((x) => <p key={x}>{x}</p>)}
                {s.ul && <ul>{s.ul.map((x) => <li key={x}>{x}</li>)}</ul>}
              </section>
            ))}
            <p className="pv-date">{p.updated}</p>
          </article>
        </div>
      </section>
    </main>
  )
}
