import { PageHero } from '../components/Header.jsx'
import { Cta } from '../components/Footer.jsx'
import { Reveal } from '../components/ui.jsx'
import { useLang, usePageTitle } from '../i18n.jsx'

export default function About() {
  const { t } = useLang()
  const a = t.about
  const p = t.process
  usePageTitle(t.nav.about, 'about')
  return (
    <main id="main" tabIndex={-1}>
      <PageHero eyebrow={a.eyebrow} title={a.title} titleGrad={a.titleGrad} intro={a.intro} />

      <section className="sec">
        <div className="wrap about-story">
          <Reveal as="h2">{a.storyTitle}</Reveal>
          <div>
            {a.story.map((para, i) => <Reveal as="p" key={i} delay={`${i * 0.08}s`}>{para}</Reveal>)}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal as="h2" className="block-title">{a.principlesTitle}</Reveal>
          <div className="principles">
            {a.principles.map(([title, text], i) => (
              <Reveal className="principle" key={title} delay={`${i * 0.08}s`}>
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec process" style={{ paddingBlock: 'clamp(70px,9vw,120px)' }}>
        <div className="wrap">
          <Reveal as="h2" className="block-title">{p.eyebrow}</Reveal>
          <div className="steps">
            {p.steps.map(([title, text], i) => (
              <Reveal key={i} className="step" delay={i ? `${i * 0.08}s` : undefined}>
                <div className="n">{String(i + 1).padStart(2, '0')}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap about-split">
          <Reveal>
            <h2>{a.aiTitle}</h2>
            <p>{a.aiText}</p>
          </Reveal>
          <Reveal delay=".1s">
            <h2>{a.fromTitle}</h2>
            <p>{a.fromText}</p>
            <ul className="quotes">{a.quotes.map((q) => <li key={q}>{q}</li>)}</ul>
          </Reveal>
        </div>
      </section>

      <Cta />
    </main>
  )
}
