import { useEffect, useRef } from 'react'
import { startShader } from '../shader.js'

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
  useEffect(() => startShader(ref.current, speed), [speed])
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
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
  flow: (
    <>
      <circle cx="6" cy="7" r="2.5" />
      <circle cx="18" cy="17" r="2.5" />
      <path d="M8.5 7H14a3 3 0 013 3v4.5M15.5 17H10a3 3 0 01-3-3V9.5" />
    </>
  ),
}

export const Icon = ({ name }) => <svg viewBox="0 0 24 24">{icons[name]}</svg>
