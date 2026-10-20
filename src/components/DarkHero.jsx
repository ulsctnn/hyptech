import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Kinetic, sliceGradients } from './Header.jsx'

// Inner-page opening: a night scene with a two-line kinetic headline (the second line in the sunset), the
// lede, an optional breadcrumb and an optional visual beside it. Without a visual, a distant planet hangs
// in the upper corner: the same world as the home horizon, seen from further away. The letters focus in
// once, as the page arrives (after the intro when it plays); nothing here is tied to the scroll.
export function DarkHero({ title, lede, crumbs, aside, children, className = '' }) {
  const ref = useRef(null)
  const [l1, l2] = title

  useEffect(() => {
    const root = ref.current
    const html = document.documentElement
    sliceGradients(root)
    const ro = new ResizeObserver(() => sliceGradients(root))
    ro.observe(root.querySelector('h1'))
    let raf = 0
    const on = () => root.classList.add('on')
    if (html.classList.contains('intro')) addEventListener('intro:done', on, { once: true })
    else raf = requestAnimationFrame(() => { raf = requestAnimationFrame(on) })
    return () => { ro.disconnect(); cancelAnimationFrame(raf); removeEventListener('intro:done', on) }
  }, [title])

  return (
    <header className={`dh${aside ? '' : ' solo'} ${className}`.trim()} data-theme="dark" ref={ref}>
      {!aside && <div className="dh-moon planet" aria-hidden="true" />}
      <div className="wrap dh-in">
        <div className="dh-copy">
          {crumbs && (
            <nav className="crumbs dh-fade" aria-label={crumbs.label}>
              <ol>
                {crumbs.items.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
                <li aria-current="page">{crumbs.current}</li>
              </ol>
            </nav>
          )}
          <h1 aria-label={`${l1} ${l2}`} data-glow>
            <span className="kt" aria-hidden="true"><Kinetic text={l1} /></span>
            <span className="kt kt-g" aria-hidden="true"><Kinetic text={l2} from={l1.length} /></span>
          </h1>
          {lede && <p className="dh-lede dh-fade" style={{ '--d': '.45s' }}>{lede}</p>}
          {children && <div className="dh-more dh-fade" style={{ '--d': '.6s' }}>{children}</div>}
        </div>
        {aside && <div className="dh-aside dh-fade" style={{ '--d': '.25s' }}>{aside}</div>}
      </div>
    </header>
  )
}
