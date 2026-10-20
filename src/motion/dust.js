// Warm dust over the horizon: embers drift up from the planet's rim, glow and fade. Plain 2D canvas.
// Draws only while the horizon is on screen (html.hz-live). Returns a cleanup fn.
const COLORS = ['255,197,138', '255,138,69', '255,74,54', '219,10,60', '255,241,226']

export function startDust(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const html = document.documentElement
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const count = window.innerWidth < 700 ? 38 : 80
  let w = 0, h = 0, raf = 0, timer = 0, dead = false, last = 0

  const spawn = (p, anywhere) => {
    p.x = Math.random() * w
    // most embers start near the rim (lower third), a few anywhere for depth
    p.y = anywhere ? Math.random() * h : h * (0.62 + Math.random() * 0.34)
    p.r = (Math.random() * 1.5 + 0.4) * dpr
    p.vy = -(Math.random() * 0.28 + 0.06) * dpr
    p.vx = (Math.random() - 0.5) * 0.14 * dpr
    p.peak = Math.random() * 0.65 + 0.2
    p.age = 0
    p.span = 380 + Math.random() * 620
    p.c = COLORS[(Math.random() * COLORS.length) | 0]
    p.seed = Math.random() * 1000
    return p
  }
  const parts = []

  const resize = () => {
    w = canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
    h = canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (!parts.length) for (let i = 0; i < count; i++) parts.push(spawn({}, true))
  }

  // drawn at ~30fps with the motion scaled by the time that passed: embers this slow look the same, at half the cost
  const frame = (now) => {
    if (dead) return
    if (!html.classList.contains('hz-live')) {
      // horizon scrolled away: idle cheaply until it comes back
      timer = setTimeout(() => { raf = requestAnimationFrame(frame) }, 300)
      return
    }
    if (now - last < 30) { raf = requestAnimationFrame(frame); return }
    const k = Math.min(3, (now - last) / 16.7)
    last = now
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'
    for (const p of parts) {
      p.age += k
      p.x += (p.vx + Math.sin((p.age + p.seed) * 0.012) * 0.18 * dpr) * k
      p.y += p.vy * k
      const life = p.age / p.span
      if (life >= 1 || p.y < -10) { spawn(p, false); continue }
      const a = p.peak * Math.sin(Math.PI * life)
      // soft halo + bright core
      ctx.fillStyle = `rgba(${p.c},${a * 0.18})`
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = `rgba(${p.c},${a})`
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
    }
    raf = requestAnimationFrame(frame)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  raf = requestAnimationFrame(frame)
  return () => {
    dead = true
    cancelAnimationFrame(raf)
    clearTimeout(timer)
    ro.disconnect()
  }
}
