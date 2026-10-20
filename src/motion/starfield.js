// The home page's night sky, drawn on one fixed canvas behind every dark section.
// - Three layers of stars drift up at different speeds as the page scrolls down (parallax: you feel the descent).
// - One sunset comet (home page only) travels across the screen in step with how far down the page you are;
//   its tail stretches when you scroll fast and settles when you stop. It never crosses type or another light:
//   wherever it would pass over [data-glow] content or a registered light (the 3D form, see glow.js) it fades
//   out, as if behind a cloud, and comes back on the other side.
// Returns { stop, setComet }.
import { lights } from './glow.js'

const LAYERS = [
  { n: 80, speed: 0.06, r: [0.35, 0.8], a: 0.38 },
  { n: 44, speed: 0.15, r: [0.6, 1.2], a: 0.55 },
  { n: 16, speed: 0.3, r: [0.9, 1.7], a: 0.8 },
]
const TRAIL = 64

// where the comet is (0..1 of the viewport) at a given page progress: a long, weaving journey
const route = (p) => ({
  x: 0.5 + 0.38 * Math.sin(p * Math.PI * 3 + 0.5),
  y: 0.24 + 0.52 * (0.5 - 0.5 * Math.cos(p * Math.PI * 5)),
})

export function startStarfield(canvas, { reduce = false } = {}) {
  let comet = false
  const ctx = canvas.getContext('2d')
  if (!ctx) return { stop() {}, setComet() {} }
  const coarse = matchMedia('(pointer: coarse)').matches
  const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 2)
  let w = 1, h = 1, raf = 0, dead = false, maxScroll = 1, frame = 0, last = 0
  const stars = []
  const trail = []
  let cx = -1, cy = -1, cometA = 0
  const html = document.documentElement
  // where the comet must not pass: re-read every few frames (cheap: a handful of rects), in CSS px
  let avoid = []
  const readAvoid = () => {
    const vh = window.innerHeight
    avoid = []
    document.querySelectorAll('[data-glow]').forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.width && r.bottom > 0 && r.top < vh) avoid.push([r.left, r.top, r.right, r.bottom])
    })
    lights.forEach((get) => { const c = get(); if (c) avoid.push([c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r]) })
  }
  const blocked = (x, y) => {
    const m = 68 // the glow around the head, plus air
    return avoid.some(([l, t, r, b]) => x > l - m && x < r + m && y > t - m && y < b + m)
  }

  // stars are placed once, in 0..1 coordinates: a resize (a phone's toolbar sliding in and out) only
  // rescales the canvas and never reshuffles the sky
  LAYERS.forEach((L, li) => {
    for (let i = 0; i < Math.round(L.n * (coarse ? 0.6 : 1)); i++) {
      stars.push({ li, x: Math.random(), y: Math.random(), r: L.r[0] + Math.random() * (L.r[1] - L.r[0]), tw: Math.random() * Math.PI * 2 })
    }
  })
  const resize = () => {
    const nw = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const nh = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (nw === w && nh === h) return
    w = canvas.width = nw
    h = canvas.height = nh
  }
  const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight) }

  const draw = (now) => {
    if (dead) return
    // phones always, and every page without the comet: the slow twinkle looks the same at 30fps
    if ((coarse || !comet) && now - last < 30) { raf = requestAnimationFrame(draw); return }
    last = now
    if (++frame % 60 === 0) measure()
    if (comet && frame % (coarse ? 3 : 6) === 0) readAvoid()
    const sy = window.scrollY
    const p = Math.min(1, Math.max(0, sy / maxScroll))
    ctx.clearRect(0, 0, w, h)

    // stars: wrap vertically so the field never runs out
    // (one colour, the twinkle goes through globalAlpha: no colour string to build and parse per star per frame)
    ctx.fillStyle = 'rgb(255,236,224)'
    for (const s of stars) {
      const L = LAYERS[s.li]
      const y = (((s.y * h - sy * L.speed * dpr) % h) + h) % h
      ctx.globalAlpha = reduce ? L.a : L.a * (0.65 + 0.35 * Math.sin(now * 0.0016 + s.tw))
      ctx.beginPath(); ctx.arc(s.x * w, y, s.r * dpr, 0, Math.PI * 2); ctx.fill()
    }
    ctx.globalAlpha = 1

    if (!comet) { cometA = 0; trail.length = 0; cx = -1; raf = requestAnimationFrame(draw); return }

    // comet: ease toward its point on the route, remember where it has been
    const t = route(p)
    const drift = reduce ? 0 : Math.sin(now * 0.0007) * 0.008
    const tx = (t.x + drift) * w, ty = (t.y + drift * 0.6) * h
    if (cx < 0) { cx = tx; cy = ty }
    cx += (tx - cx) * 0.05
    cy += (ty - cy) * 0.05
    trail.unshift([cx, cy])
    if (trail.length > TRAIL) trail.pop()

    // a section with its own guiding light (html.no-comet) gets the stage, and type is never crossed:
    // the comet fades out meanwhile
    const hide = html.classList.contains('no-comet') || blocked(cx / dpr, cy / dpr)
    cometA += ((hide ? 0 : 1) - cometA) * (hide ? 0.14 : 0.05)
    if (cometA < 0.01) { raf = requestAnimationFrame(draw); return }
    ctx.globalAlpha = cometA

    ctx.lineCap = 'round'
    for (let i = 1; i < trail.length; i++) {
      const k = 1 - i / trail.length
      ctx.strokeStyle = `rgba(${Math.round(255 - 36 * (1 - k))},${Math.round(150 * k + 10)},${Math.round(70 * k + 50)},${0.55 * k * k})`
      ctx.lineWidth = (0.8 + 4.2 * k) * dpr
      ctx.beginPath(); ctx.moveTo(trail[i - 1][0], trail[i - 1][1]); ctx.lineTo(trail[i][0], trail[i][1]); ctx.stroke()
    }
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 40 * dpr)
    glow.addColorStop(0, 'rgba(255,214,170,.9)')
    glow.addColorStop(0.25, 'rgba(255,138,69,.4)')
    glow.addColorStop(1, 'rgba(219,10,60,0)')
    ctx.fillStyle = glow
    ctx.beginPath(); ctx.arc(cx, cy, 40 * dpr, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#fff8f0'
    ctx.beginPath(); ctx.arc(cx, cy, 3.2 * dpr, 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 1

    raf = requestAnimationFrame(draw)
  }

  const onVis = () => {
    cancelAnimationFrame(raf)
    if (!document.hidden) raf = requestAnimationFrame(draw)
  }
  const ro = new ResizeObserver(() => { resize(); measure() })
  ro.observe(canvas)
  resize()
  measure()
  document.addEventListener('visibilitychange', onVis)
  raf = requestAnimationFrame(draw)
  return {
    setComet(on) { comet = on },
    stop() {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    },
  }
}
