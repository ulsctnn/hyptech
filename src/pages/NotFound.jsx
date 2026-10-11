import { Link } from 'react-router-dom'
import { PageHero } from '../components/Header.jsx'
import { Arrow, Reveal } from '../components/ui.jsx'
import { useLang, usePageTitle } from '../i18n.jsx'

export default function NotFound() {
  const { t } = useLang()
  const n = t.notFound
  usePageTitle('404', null, { noindex: true })
  return (
    <main id="main" tabIndex={-1}>
      <PageHero eyebrow={n.eyebrow} title={n.title} titleGrad={n.titleGrad} intro={n.intro} />
      <section className="sec">
        <div className="wrap">
          <Reveal>
            <Link to="/" className="btn btn-sunset">{n.home} <Arrow /></Link>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
