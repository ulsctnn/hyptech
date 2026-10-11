import { Link } from 'react-router-dom'
import { PageHero } from '../components/Header.jsx'
import { Arrow, Reveal } from '../components/ui.jsx'
import { useLang } from '../i18n.jsx'

export default function NotFound() {
  const { t, path } = useLang()
  const n = t.notFound
  return (
    <main id="main" tabIndex={-1}>
      <PageHero eyebrow={n.eyebrow} title={n.title} titleGrad={n.titleGrad} intro={n.intro} />
      <section className="sec">
        <div className="wrap">
          <Reveal>
            <Link to={path('home')} className="btn btn-sunset">{n.home} <Arrow /></Link>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
