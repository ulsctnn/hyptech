// Opening sequence: a giant "h" alone, then "yptech" pours out of it to the right (liquid, via a CSS blur + contrast goo),
// the word settles and flies into the nav logo while the dark dissolves into the page. Plain DOM; public/intro-gate.js
// decides whether it plays (fresh arrivals from outside the site only, nothing stored in the browser).
const EASE = 'cubic-bezier(.65,0,.25,1)'
const WORD = 'hyptech'
const GOO_REF = 240 // font size (px) the blur values below were tuned at
const BLUR = [[0, 14], [450, 3], [650, 3], [1100, 10], [2100, 0]] // [ms, goo blur] piecewise linear

const lerp = (t) => {
  for (let i = 1; i < BLUR.length; i++) {
    if (t <= BLUR[i][0]) {
      const [t0, v0] = BLUR[i - 1], [t1, v1] = BLUR[i]
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
    }
  }
  return 0
}

export async function runIntro() {
  const html = document.documentElement
  if (!html.classList.contains('intro')) return
  const finish = () => {
    html.classList.remove('intro')
    dispatchEvent(new Event('intro:done'))
  }
  try {
    await Promise.race([document.fonts.load('600 100px Outfit'), new Promise((r) => setTimeout(r, 1500))])

    const ov = document.createElement('div')
    ov.className = 'intro-ov'
    ov.setAttribute('aria-hidden', 'true')
    // The goo is plain CSS, no SVG filter (filter:url(#id) on HTML is skipped by many mobile browsers): white letters on
    // black are blurred, contrast() snaps the blur to a hard edge so blobs merge, and that black/white result multiplies
    // over a sunset gradient layer underneath that moves with the row. At lift the row turns back into gradient text.
    const el = (tag, cls, parent) => {
      const n = document.createElement(tag)
      n.className = cls
      parent?.appendChild(n)
      return n
    }
    const gradLayer = el('div', 'intro-layer', ov)
    const gsh = el('div', 'intro-gsh', gradLayer)
    const gl = el('i', 'intro-gl', gsh)
    const gooLayer = el('div', 'intro-layer intro-goo', ov)
    const row = el('div', 'intro-row', gooLayer)
    for (const c of WORD) el('span', '', row).textContent = c
    document.body.appendChild(ov)

    const letters = [...row.children]
    const setBlur = (v) => { row.style.filter = `blur(${v.toFixed(2)}px)` }
    // the goo blur is tuned for a big desktop word; on a phone the glyphs are ~3x smaller, so it scales down with them
    const fs = parseFloat(getComputedStyle(row).fontSize)
    const gs = Math.min(1, Math.max(0.55, fs / GOO_REF)) // floor: below it the blobs stop bridging and the pour reads as letters fading in
    // the word is narrow on a phone, so letters have less ground to cover: space their arrivals wider or they pile up
    const step = 70 + (1 - gs) * 90
    const tscale = (1850 + 6 * step) / (1850 + 6 * 70) // the blur timeline stretches with the later arrivals, else it ends before the last letter lands
    setBlur(BLUR[0][1] * gs)
    const lefts = letters.map((l) => l.offsetLeft)
    const w0 = letters[0].offsetWidth
    const shift = row.offsetWidth / 2 - w0 / 2 // puts the "h" dead centre
    gl.style.width = row.offsetWidth + 'px'
    // letter boxes overhang the row by .14em each side (see .intro-row span), so the gradient spans that too
    const pad = parseFloat(getComputedStyle(row).fontSize) * 0.14
    letters.forEach((l, i) => {
      l.style.setProperty('--w', row.offsetWidth + pad * 2 + 'px')
      l.style.setProperty('--x', -(lefts[i] + pad) + 'px')
    })

    letters.forEach((l, i) => {
      if (!i) {
        l.animate([{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 650, easing: EASE, fill: 'both' })
        return
      }
      const d = lefts[i] - w0 * 0.5
      l.animate(
        [
          // opacity is read through the goo threshold, so a slow fade-in just pops: the letter buds off the "h" already solid
          { transform: `translateX(${-d}px) scale(.55)`, opacity: 0 },
          { transform: `translateX(${-d * 0.9}px) scale(.7)`, opacity: 1, offset: 0.12 },
          { transform: `translateX(${-d * 0.45}px) scale(1.25,.8)`, opacity: 1, offset: 0.5 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 1200, delay: 650 + i * step, easing: EASE, fill: 'both' },
      )
    })
    ;[row, gsh].forEach((n) => n.animate([{ transform: `translateX(${shift}px)` }, { transform: 'none' }], { duration: 1500, delay: 650, easing: EASE, fill: 'both' }))

    let t0 = performance.now(), raf = 0, closed = false
    const tick = (now) => {
      setBlur(lerp((now - t0) / tscale) * gs)
      if (!closed && (now - t0) / tscale < BLUR[BLUR.length - 1][0]) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const lift = () => {
      if (closed) return
      closed = true
      cancelAnimationFrame(raf)
      // settle every letter, then lift the word out of the overlay so it can fly on its own layer
      ;[row, ...letters].forEach((n) => n.getAnimations().forEach((an) => an.cancel()))
      const r = row.getBoundingClientRect()
      const logo = document.querySelector('nav .logo')
      row.style.filter = ''
      row.classList.add('lit') // white mask letters become the real gradient letters
      Object.assign(row.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' })
      row.classList.add('intro-fly')
      document.body.appendChild(row)
      gradLayer.remove()
      gooLayer.remove()
      html.classList.add('intro-flying') // hides the real nav logo until the word lands on it

      finish() // page underneath becomes visible and its own entrance animations start
      // the dark dissolves instead of sliding away: the page behind comes up out of a heavy blur
      // (same feel as the hero's own scene changes), while its contents rise into place
      const out = ov.animate(
        [
          { backgroundColor: 'rgba(0,0,0,1)', backdropFilter: 'blur(28px)', webkitBackdropFilter: 'blur(28px)' },
          { backgroundColor: 'rgba(0,0,0,.35)', backdropFilter: 'blur(18px)', webkitBackdropFilter: 'blur(18px)', offset: 0.45 },
          { backgroundColor: 'rgba(0,0,0,0)', backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)' },
        ],
        { duration: 1300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' },
      )
      out.onfinish = () => ov.remove()

      const land = () => { html.classList.remove('intro-flying'); row.remove() }
      const lr = logo?.getBoundingClientRect()
      if (!lr?.width) {
        row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500 }).onfinish = land
        return
      }
      // FLIP: scale by width, line the word's left edge and vertical centre up with the logo's
      const k = lr.width / r.width
      const tx = lr.left - r.left
      const ty = lr.top + lr.height / 2 - (r.height * k) / 2 - r.top
      const fly = row.animate(
        [{ transform: 'none' }, { transform: `translate(${tx}px, ${ty}px) scale(${k})` }],
        { duration: 1100, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' },
      )
      fly.onfinish = land
    }
    const timer = setTimeout(lift, 650 + 6 * step + 1500 + 450)
    const skip = () => { clearTimeout(timer); lift() }
    ov.addEventListener('click', skip)
    addEventListener('keydown', skip, { once: true })
  } catch {
    finish()
  }
}
