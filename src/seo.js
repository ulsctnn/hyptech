// Head tags per page and language. Used at build time (prerender) and in the browser (client navigation),
// so crawlers and visitors see the same thing.
import { LANGS, ROUTES, SITE } from './routes.js'

const NAME = 'HypTech Studio'
const TAGLINE = { tr: 'Fikirden ürüne', en: 'From idea to product' }
const OG_LOCALE = { tr: 'tr_TR', en: 'en_US' }
const OG_ALT = { tr: 'HypTech Studio, fikirden ürüne', en: 'HypTech Studio, from idea to product' }
const LD_DESC = {
  tr: 'Web siteleri, mobil uygulamalar, yazılım sistemleri ve yapay zeka araçları geliştiren dijital ürün stüdyosu.',
  en: 'Digital product studio building websites, mobile apps, software systems and AI tools.',
}

const url = (path) => SITE + (path === '/' ? '/' : path)

// key: a ROUTES key, or null for the 404 page.
export function buildHead(lang, key, t) {
  const ogImage = `${SITE}/og-${lang}.jpg`
  if (key === null) {
    return { lang, key, title: `${NAME} | 404`, description: t.meta.home, robots: 'noindex', canonical: null, alternates: [], ogLocale: OG_LOCALE[lang], ogImage, ogAlt: OG_ALT[lang], ogUrl: `${SITE}/` }
  }
  const canonical = url(ROUTES[key][lang])
  return {
    lang,
    key,
    title: `${NAME} | ${key === 'home' ? TAGLINE[lang] : t.nav[key]}`,
    description: t.meta[key],
    robots: null,
    canonical,
    alternates: [
      ...LANGS.map((l) => ({ hreflang: l, href: url(ROUTES[key][l]) })),
      { hreflang: 'x-default', href: url(ROUTES[key].tr) },
    ],
    ogLocale: OG_LOCALE[lang],
    ogImage,
    ogAlt: OG_ALT[lang],
    ogUrl: canonical,
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function headHtml(h) {
  const other = h.lang === 'tr' ? 'en' : 'tr'
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE}/#org`,
    name: NAME,
    alternateName: ['HypTech', 'hyptech'],
    url: `${SITE}/`,
    logo: `${SITE}/favicon-512.png`,
    image: h.ogImage,
    description: LD_DESC[h.lang],
    email: 'hello@hyptech.studio',
    telephone: '+905462672605',
    address: { '@type': 'PostalAddress', addressLocality: 'Konyaaltı, Antalya', addressCountry: 'TR' },
    availableLanguage: ['tr', 'en'],
    knowsAbout: ['Web development', 'Mobile app development', 'Custom software', 'AI tools', 'Business automation'],
    sameAs: ['https://www.instagram.com/hyptechstudio/'],
  }
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}">`,
    h.robots && `<meta name="robots" content="${h.robots}">`,
    h.canonical && `<link rel="canonical" href="${h.canonical}">`,
    ...h.alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}">`),
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${NAME}">`,
    `<meta property="og:title" content="${esc(h.title)}">`,
    `<meta property="og:description" content="${esc(h.description)}">`,
    `<meta property="og:url" content="${h.ogUrl}">`,
    `<meta property="og:locale" content="${OG_LOCALE[h.lang]}">`,
    `<meta property="og:locale:alternate" content="${OG_LOCALE[other]}">`,
    `<meta property="og:image" content="${h.ogImage}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(h.ogAlt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:image" content="${h.ogImage}">`,
    `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  ].filter(Boolean).join('\n')
}

// Browser side: keep the tags in sync after client-side navigation.
export function applyHead(h) {
  const head = document.head
  const mk = (tag, attrs) => () => Object.assign(document.createElement(tag), attrs)
  const prop = (p) => () => {
    const m = document.createElement('meta')
    m.setAttribute('property', p)
    return m
  }
  const set = (sel, make, attr, value) => {
    let el = head.querySelector(sel)
    if (!el) {
      el = make()
      head.appendChild(el)
    }
    el.setAttribute(attr, value)
  }
  document.documentElement.lang = h.lang
  document.title = h.title
  set('meta[name="description"]', mk('meta', { name: 'description' }), 'content', h.description)
  set('meta[property="og:title"]', prop('og:title'), 'content', h.title)
  set('meta[property="og:description"]', prop('og:description'), 'content', h.description)
  set('meta[property="og:url"]', prop('og:url'), 'content', h.ogUrl)
  set('meta[property="og:locale"]', prop('og:locale'), 'content', h.ogLocale)
  set('meta[property="og:image"]', prop('og:image'), 'content', h.ogImage)
  set('meta[name="twitter:image"]', mk('meta', { name: 'twitter:image' }), 'content', h.ogImage)
  head.querySelector('meta[name="robots"]')?.remove()
  if (h.robots) set('meta[name="robots"]', mk('meta', { name: 'robots' }), 'content', h.robots)
  head.querySelector('link[rel="canonical"]')?.remove()
  if (h.canonical) set('link[rel="canonical"]', mk('link', { rel: 'canonical' }), 'href', h.canonical)
  head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
  h.alternates.forEach((a) => head.appendChild(Object.assign(document.createElement('link'), { rel: 'alternate', hreflang: a.hreflang, href: a.href })))
}
