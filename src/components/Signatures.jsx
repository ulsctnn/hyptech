import { useEffect, useRef } from 'react'
import { Kinetic, sliceGradients } from './Header.jsx'
import { useFx } from '../motion/useFx.js'

// Each discipline page has one authored moment of its own:
//   social   a wall of feeds that never stops moving
//   web      one page, resized from desktop to phone as you scroll, its layout reflowing on the way
//   mobile   a phone walked through a booking: open, choose, confirm
//   software five systems handing work to each other, live
// All of them are decorative (aria-hidden); the heading and text beside them carry the meaning.

const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.6 5c2 0 3.4 1.1 4.4 2.6C12 6.1 13.4 5 15.4 5 19 5 21 8.6 19.6 11.8 17.5 16.4 12 21 12 21z" /></svg>
)

// plays an ambient loop only while it is on screen: .run on the element
function useRunInView(ref, threshold = 0.15) {
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(([e]) => el.classList.toggle('run', e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold])
}

// The section heading of a signature: two lines, the second in the sunset, focusing in once in view.
export function SigHeading({ h, text }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    sliceGradients(el)
    const ro = new ResizeObserver(() => sliceGradients(el))
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('on'); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => { ro.disconnect(); io.disconnect() }
  }, [h])
  return (
    <div className="sig-copy" ref={ref}>
      <h2 className="sig-h" aria-label={h.join(' ')} data-glow>
        <span className="kt" aria-hidden="true"><Kinetic text={h[0]} /></span>
        <span className="kt kt-g" aria-hidden="true"><Kinetic text={h[1]} from={h[0].length} /></span>
      </h2>
      <p className="sig-text">{text}</p>
    </div>
  )
}

/* ---------- social: the feed wall ---------- */
function Post({ g, like }) {
  return (
    <div className="sw-post">
      <div className="sw-meta"><span /><b /></div>
      <div className={`sw-img g${g}`} />
      <div className="sw-act"><i className={like ? 'sw-like on' : 'sw-like'}><Heart /></i><i /><i /></div>
      <div className="sw-cap"><b /><b /></div>
    </div>
  )
}
const COLS = [[0, 1, 2, 3, 4], [3, 4, 0, 1, 2], [2, 0, 4, 3, 1], [4, 2, 1, 0, 3]]

export function SocialWall({ sig }) {
  const ref = useRef(null)
  useRunInView(ref)
  return (
    <section className="sig sig-social" data-theme="dark" ref={ref}>
      <div className="wrap sig-in">
        <SigHeading h={sig.h} text={sig.text} />
        <div className="sw" aria-hidden="true">
          {COLS.map((c, ci) => (
            <div className={`sw-col sw-c${ci}`} key={ci}>
              {/* the column holds its posts twice: drifting by exactly one copy loops without a seam */}
              <div className="sw-track">
                {[...c, ...c].map((g, i) => <Post key={i} g={g} like={(i + ci) % 3 === 0} />)}
              </div>
            </div>
          ))}
          <div className="sw-pops">{[0, 1, 2, 3, 4].map((i) => <i key={i}><Heart /></i>)}</div>
        </div>
      </div>
    </section>
  )
}

/* ---------- web: one page, every screen ---------- */
function Site() {
  return (
    <div className="rf-site">
      <div className="rf-nav"><b /><span><i /><i /><i /><i /></span><u /></div>
      <div className="rf-hero">
        <div className="rf-hcopy"><b /><b /><i /><i /><em /></div>
        <div className="rf-himg" />
      </div>
      <div className="rf-cards">{[0, 1, 2].map((i) => <div key={i}><span /><b /><i /><i /></div>)}</div>
      <div className="rf-band"><b /><em /></div>
    </div>
  )
}
const SIZES = [1100, 760, 390] // design widths: desktop, tablet, phone

export function ResponsiveFrame({ sig }) {
  const ref = useRef(null)
  useFx(ref, (gsap, ScrollTrigger, el) => {
    const stage = el.querySelector('.rf-stage')
    const frame = el.querySelector('.rf-frame')
    const labels = [...el.querySelectorAll('.rf-sizes li')]
    const H = 620 // design height of the screen
    let sw = 1, sh = 1
    const measure = () => { sw = stage.clientWidth; sh = stage.clientHeight }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    // the width is the scroll's to drive (a frame, not type); the size labels switch in full at thresholds
    // each size holds for a while so its layout can be seen, the frame only moves between them
    const ease = (x) => x * x * (3 - 2 * x)
    const seg = (p, a, b) => ease(Math.min(1, Math.max(0, (p - a) / (b - a))))
    const set = (p) => {
      const w = SIZES[0] + (SIZES[1] - SIZES[0]) * seg(p, 0.22, 0.4) + (SIZES[2] - SIZES[1]) * seg(p, 0.58, 0.76)
      const k = Math.min(1, sw / (w + 2), sh / (H + 40))
      frame.style.setProperty('--w', w.toFixed(1) + 'px')
      frame.style.setProperty('--k', k.toFixed(4))
      frame.classList.toggle('is-phone', w < 520)
      const at = w >= 880 ? 0 : w >= 600 ? 1 : 2
      labels.forEach((l, i) => l.classList.toggle('on', i === at))
    }
    set(0)
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: (s) => set(s.progress) })
    return () => ro.disconnect()
  })
  return (
    <section className="sig sig-web" data-theme="dark" ref={ref}>
      <div className="rf-pin">
        <div className="wrap rf-head">
          <SigHeading h={sig.h} text={sig.text} />
          <ol className="rf-sizes" aria-hidden="true">{sig.sizes.map((s, i) => <li key={s} className={i ? '' : 'on'}>{s}</li>)}</ol>
        </div>
        <div className="wrap rf-stage" aria-hidden="true">
          <div className="rf-frame">
            <div className="rf-chrome"><i /><i /><i /><span /></div>
            <div className="rf-screen"><Site /></div>
          </div>
        </div>
        {/* without motion: the same page at all three sizes, side by side */}
        <div className="wrap rf-static" aria-hidden="true">
          {SIZES.map((w, i) => (
            <figure key={w} className={`rf-frame rf-f${i}`} style={{ '--w': w + 'px' }}>
              <div className="rf-chrome"><i /><i /><i /><span /></div>
              <div className="rf-screen"><Site /></div>
              <figcaption>{sig.sizes[i]}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- mobile: open, choose, confirm ---------- */
function Screens() {
  return (
    <div className="pf-screens">
      {/* open: a list of places, one about to be tapped */}
      <div className="pf-s pf-s0">
        <div className="pf-top"><b /><span /></div>
        <div className="pf-search" />
        <div className="pf-chips"><i /><i /><i /></div>
        {[0, 1, 2].map((i) => <div className={`pf-item${i === 0 ? ' pf-pick' : ''}`} key={i}><span /><div><b /><i /></div><em /></div>)}
      </div>
      {/* choose: a day and a time */}
      <div className="pf-s pf-s1">
        <div className="pf-cover" />
        <div className="pf-title"><b /><i /></div>
        <div className="pf-cal">{Array.from({ length: 21 }, (_, i) => <i key={i} className={i === 11 ? 'pf-day' : ''} />)}</div>
        <div className="pf-times">{[0, 1, 2, 3].map((i) => <i key={i} className={i === 2 ? 'pf-time' : ''} />)}</div>
        <div className="pf-cta" />
      </div>
      {/* confirm: done */}
      <div className="pf-s pf-s2">
        <svg className="pf-check" viewBox="0 0 52 52"><circle cx="26" cy="26" r="23" pathLength="1" /><path d="M15 27l7 7 15-16" pathLength="1" /></svg>
        <b className="pf-done" /><i className="pf-done2" />
        <div className="pf-ticket"><span /><div><b /><i /></div></div>
      </div>
      <span className="pf-tap" />
    </div>
  )
}

export function PhoneFlow({ sig }) {
  const ref = useRef(null)
  useFx(ref, (gsap, ScrollTrigger, el) => {
    const steps = [...el.querySelectorAll('.pf-steps li')]
    let cur = -1
    const show = (i) => {
      if (i === cur) return
      cur = i
      el.classList.toggle('s1', i >= 1)
      el.classList.toggle('s2', i >= 2)
      steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i) })
    }
    show(0)
    // each stage plays in full once its third of the scroll is reached (reversed on the way back)
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (s) => show(Math.min(2, Math.floor(s.progress * 3))) })
  })
  return (
    <section className="sig sig-mobile" data-theme="dark" ref={ref}>
      <div className="pf-pin">
        <div className="wrap pf-in">
          <div>
            <SigHeading h={sig.h} text={sig.text} />
            <ol className="pf-steps" aria-hidden="true">{sig.steps.map((s, i) => <li key={s} className={i ? '' : 'on'}><b>{i + 1}</b>{s}</li>)}</ol>
          </div>
          <div className="pf-stage" aria-hidden="true">
            <div className="pf-phone"><Screens /></div>
          </div>
          {/* without motion: the three screens side by side */}
          <div className="pf-static" aria-hidden="true">
            {[0, 1, 2].map((i) => <div key={i} className={`pf-phone pf-only${i}`}><Screens /></div>)}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- software: systems talking to each other ---------- */
const NODE_ICONS = [
  <path key="0" d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10" />,
  <path key="1" d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5" />,
  <path key="2" d="M3 6h18v12H3zM3 10h18M7 15h4" />,
  <path key="3" d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />,
  <path key="4" d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
]

export function SystemFlow({ sig }) {
  const ref = useRef(null)
  useRunInView(ref, 0.3)
  return (
    <section className="sig sig-software" data-theme="dark" ref={ref}>
      <div className="wrap sig-in sf-in">
        <SigHeading h={sig.h} text={sig.text} />
        <ol className="sf" aria-label={sig.nodes.join(', ')}>
          {sig.nodes.map((n, i) => (
            <li key={n} className="sf-node" style={{ '--n': i }}>
              <span className="sf-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{NODE_ICONS[i]}</svg>
              </span>
              <b>{n}</b>
              {i < sig.nodes.length - 1 && <i className="sf-link" aria-hidden="true"><u /></i>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export const SIGNATURES = { social: SocialWall, web: ResponsiveFrame, mobile: PhoneFlow, software: SystemFlow }
