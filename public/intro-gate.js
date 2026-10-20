// Runs before first paint (blocking, same-origin so CSP allows it).
// `fx`: motion-capable visit, so scroll-driven layouts (pinned sections, smooth scroll) apply from the first paint
// and never jump. Without it the CSS falls back to a static page.
// `intro`: the opening sequence is pending, content stays hidden until src/intro.js takes over.
// Plays only on a fresh arrival from outside the site: never on a reload, never on back/forward, never when
// a page of ours links to another, and never with reduced motion. Nothing is stored in the browser to decide
// this (the privacy notice promises exactly that). ?intro forces it.
(function () {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    var html = document.documentElement
    html.classList.add('fx')
    if (/[?&]intro\b/.test(location.search)) return html.classList.add('intro')
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]
    var type = nav ? nav.type : ['navigate', 'reload', 'back_forward'][(performance.navigation || {}).type] || 'navigate'
    if (type !== 'navigate') return
    var from = ''
    try { from = document.referrer ? new URL(document.referrer).origin : '' } catch (e) {}
    if (from === location.origin) return
    html.classList.add('intro')
  } catch (e) {}
})()
