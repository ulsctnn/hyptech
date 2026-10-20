// Privacy-friendly analytics (Umami: no cookies, no IP storage). Does nothing until a website id is set.
// 1. Create a website at https://cloud.umami.is for hyptech.studio and copy its Website ID.
// 2. Paste it below and add the Umami hosts to the CSP in public/_headers (script-src https://cloud.umami.is,
//    connect-src https://api-gateway.umami.dev).
// Page views and web vitals come from Cloudflare Web Analytics, which Cloudflare injects on its own (allowed in the CSP).
export const ANALYTICS = { umamiId: '' }

// Where on the page a link sits, so click events say which button was used.
// Order matters: the most specific place first.
const PLACES = [
  ['.wa-float', 'float'],
  ['.mmenu', 'menu'],
  ['footer', 'footer'],
  ['.hz', 'hero'],
  ['.fin', 'closing'],
  ['.svc-page', 'service'],
  ['.contact-page', 'contact'],
  ['.work-card', 'work'],
  ['nav', 'nav'],
  ['main', 'content'],
]

function eventFor(a) {
  const href = a.getAttribute('href') || ''
  if (href.startsWith('https://wa.me/')) return 'whatsapp_click'
  if (href.startsWith('tel:')) return 'phone_click'
  if (href.startsWith('mailto:')) return 'email_click'
  if (href.includes('instagram.com')) return 'instagram_click'
  if (a.closest('.work-card')) return 'portfolio_outbound'
  return null
}

export function initAnalytics() {
  if (!ANALYTICS.umamiId) return
  const s = document.createElement('script')
  s.defer = true
  s.src = 'https://cloud.umami.is/script.js'
  s.dataset.websiteId = ANALYTICS.umamiId
  s.dataset.doNotTrack = 'true'
  document.head.appendChild(s)

  // Never sends the phone number, email address or message text: only the event name and where the link was.
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]')
    const name = a && eventFor(a)
    if (!name) return
    const place = PLACES.find(([sel]) => a.closest(sel))?.[1] ?? 'page'
    window.umami?.track(name, { place, page: location.pathname })
  })
}
