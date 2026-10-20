import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../i18n.jsx'
import { noticeSeen, saveNoticeSeen } from '../prefs.js'

// A small notice for first-time visitors: the site sets no tracking or advertising cookies, only two small ones for
// the visitor's own choices (language, this notice), and says so. There is nothing to refuse, so closing it is the
// only action; that choice is remembered (hyp-notice cookie, see prefs.js) so it does not return. It waits for the
// intro and then a beat, so it never competes with the opening.
export function Notice() {
  const { t, path } = useLang()
  const [gone, setGone] = useState(false)
  const [on, setOn] = useState(false)
  const [checked, setChecked] = useState(false)

  // read after hydration (the prerendered page cannot know the cookie), so server and client markup match
  useEffect(() => { if (noticeSeen()) setGone(true); setChecked(true) }, [])

  useEffect(() => {
    if (gone || !checked) return
    let timer = 0
    const show = () => { timer = setTimeout(() => setOn(true), 1400) }
    if (document.documentElement.classList.contains('intro')) addEventListener('intro:done', show, { once: true })
    else show()
    return () => { clearTimeout(timer); removeEventListener('intro:done', show) }
  }, [gone, checked])

  useEffect(() => {
    document.documentElement.classList.toggle('notice-on', on)
    return () => document.documentElement.classList.remove('notice-on')
  }, [on])

  const close = () => {
    saveNoticeSeen()
    setOn(false)
    setTimeout(() => setGone(true), 700) // after the exit transition
  }

  if (gone) return null
  return (
    <aside className={`notice${on ? ' on' : ''}`} aria-label={t.notice.label}>
      <p>{t.notice.text}</p>
      <div className="notice-act">
        <Link to={path('privacy')}>{t.nav.privacy}</Link>
        <button type="button" onClick={close}>{t.notice.ok}</button>
      </div>
    </aside>
  )
}
