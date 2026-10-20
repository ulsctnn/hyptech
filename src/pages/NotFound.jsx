import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { GlassLink, Kinetic, sliceGradients } from '../components/Header.jsx'
import { useLang } from '../i18n.jsx'

// Lost in the night: the home horizon, a calm line and the way back.
export default function NotFound() {
  const { t, path } = useLang()
  const n = t.notFound
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    sliceGradients(el)
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')))
    return () => cancelAnimationFrame(raf)
  }, [n.title])
  return (
    <main id="main" tabIndex={-1} className="nf-page">
      <section className="nf" data-theme="dark" ref={ref}>
        <div className="nf-planet planet" aria-hidden="true" />
        <div className="wrap nf-in">
          <p className="nf-code">404</p>
          <h1 aria-label={`${n.title} ${n.titleGrad}`}>
            <span className="kt" aria-hidden="true"><Kinetic text={n.title} /></span>
            <span className="kt kt-g" aria-hidden="true"><Kinetic text={n.titleGrad} from={n.title.length} /></span>
          </h1>
          <p className="nf-text">{n.intro}</p>
          <div className="nf-actions">
            <GlassLink to={path('home')}>{n.home}</GlassLink>
            <Link to={path('services')} className="btn btn-ghost">{t.nav.services}</Link>
            <Link to={path('contact')} className="btn btn-ghost">{t.nav.contact}</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
