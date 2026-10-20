import { useEffect, useRef } from 'react'
import { DarkHero } from '../components/DarkHero.jsx'
import { Finale } from '../components/Sections.jsx'
import { Reveal } from '../components/ui.jsx'
import { useLang } from '../i18n.jsx'

// "From idea to product": the sentences people actually start with arrive one after another as messages,
// and the studio starts typing back. Plays once, when the conversation comes into view.
function Conversation({ quotes, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div className="chat" ref={ref}>
      <ul aria-label={label}>
        {quotes.map((q, i) => <li key={q} style={{ '--n': i }}>{q.replace(/^"|"$/g, '')}</li>)}
      </ul>
      <div className="chat-reply" style={{ '--n': quotes.length }} aria-hidden="true">
        <span className="chat-av">h</span>
        <span className="chat-dots"><i /><i /><i /></span>
      </div>
    </div>
  )
}

export default function About() {
  const { t } = useLang()
  const a = t.about
  return (
    <main id="main" tabIndex={-1} className="about-page">
      <DarkHero title={[a.title, a.titleGrad]} lede={a.intro} />

      <section className="ab-story" data-theme="light">
        <div className="wrap ab-story-in">
          <Reveal as="h2">{a.storyTitle}</Reveal>
          <div>
            {a.story.map((para, i) => <Reveal as="p" key={i} delay={`${i * 0.08}s`}>{para}</Reveal>)}
          </div>
        </div>
      </section>

      <section className="ab-princ" data-theme="dark">
        <div className="wrap">
          <Reveal as="h2">{a.principlesTitle}</Reveal>
          <ol>
            {a.principles.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={`${i * 0.08}s`}>
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-ai" data-theme="dark">
        <div className="wrap ab-ai-in">
          <Reveal as="h2">{a.aiTitle}</Reveal>
          <Reveal as="p" delay=".1s">{a.aiText}</Reveal>
        </div>
      </section>

      <section className="ab-from" data-theme="light">
        <div className="wrap ab-from-in">
          <div>
            <Reveal as="h2">{a.fromTitle}</Reveal>
            <Reveal as="p" delay=".1s">{a.fromText}</Reveal>
          </div>
          <Conversation quotes={a.quotes} label={a.fromTitle} />
        </div>
      </section>

      <Finale />
    </main>
  )
}
