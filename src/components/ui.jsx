import { useEffect, useRef } from 'react'
import { startShader } from '../shader.js'
import { useLang, useWaHref } from '../i18n.jsx'

// One shared observer: adds .in once an element enters the viewport.
let observer
const getObserver = () =>
  (observer ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          observer.unobserve(e.target)
        }
      }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  ))

export function Reveal({ as: Tag = 'div', delay, className = '', style, children, ...rest }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const io = getObserver()
    io.observe(el)
    return () => io.unobserve(el)
  }, [])
  return (
    <Tag
      ref={ref}
      className={`rv ${className}`.trim()}
      style={delay ? { '--d': delay, ...style } : style}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export function ShaderCanvas({ id, speed = 1 }) {
  const ref = useRef(null)
  // Start after first paint, and only once the canvas is on screen (the footer CTA is usually far below the fold).
  useEffect(() => {
    const canvas = ref.current
    let stop, idle
    const start = () => { stop = startShader(canvas, speed) }
    const schedule = () => {
      idle = 'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 800 }) : setTimeout(start, 120)
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      schedule()
    })
    io.observe(canvas)
    return () => {
      io.disconnect()
      if ('cancelIdleCallback' in window) cancelIdleCallback(idle)
      clearTimeout(idle)
      stop?.()
    }
  }, [speed])
  return <canvas id={id} ref={ref} aria-hidden="true" />
}

export function InstagramIcon() {
  return (
    <svg className="ig-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" />
    </svg>
  )
}

export function PinIcon() {
  return (
    <svg className="ig-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}

export function MailIcon() {
  return (
    <svg className="ig-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7.5l8 6 8-6" />
    </svg>
  )
}

export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

const icons = {
  web: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9h18M7 6.5h.01M10 6.5h.01" />
    </>
  ),
  mobile: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </>
  ),
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />,
  social: (
    <>
      <path d="M4 10.5v3a1 1 0 001 1h2.5L14 18.5v-13L7.5 9.5H5a1 1 0 00-1 1z" />
      <path d="M17.5 9a4 4 0 010 6M19.5 6.5a7.5 7.5 0 010 11" />
    </>
  ),
  flow: (
    <>
      <circle cx="6" cy="7" r="2.5" />
      <circle cx="18" cy="17" r="2.5" />
      <path d="M8.5 7H14a3 3 0 013 3v4.5M15.5 17H10a3 3 0 01-3-3V9.5" />
    </>
  ),
}

export const Icon = ({ name }) => <svg viewBox="0 0 24 24" aria-hidden="true">{icons[name]}</svg>

export function WhatsAppIcon() {
  return (
    <svg className="ig-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 1 1-4.13 15.07l-.3-.18-3.1.82.83-3.02-.2-.31A8.1 8.1 0 0 1 12.04 3.8zM8.6 7.3c-.18 0-.47.07-.72.34-.25.27-.95.93-.95 2.27s.98 2.63 1.11 2.81c.14.18 1.9 3.03 4.67 4.13 2.3.9 2.77.72 3.27.68.5-.05 1.61-.66 1.84-1.3.23-.64.23-1.19.16-1.3-.07-.12-.25-.18-.52-.32-.27-.14-1.61-.8-1.86-.89-.25-.09-.43-.14-.61.14-.18.27-.7.89-.86 1.07-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.8-.72-1.35-1.62-1.51-1.89-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.5-.84-2.05-.22-.53-.45-.46-.61-.47z"/>
    </svg>
  )
}

export function PhoneIcon() {
  return (
    <svg className="ig-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />
    </svg>
  )
}

export function WhatsAppFloat() {
  const { t } = useLang()
  const href = useWaHref()
  return (
    <a className="wa-float" href={href}
      target="_blank" rel="noopener noreferrer" aria-label={t.contact.waAria}>
      <WhatsAppIcon />
    </a>
  )
}
