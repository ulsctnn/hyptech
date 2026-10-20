// Head tags per page and language. Used at build time (prerender) and in the browser (client navigation),
// so crawlers and visitors see the same thing.
import { LANGS, ROUTES, SERVICES, SITE } from './routes.js'

const NAME = 'HypTech Studio'
const TAGLINE = { tr: 'Fikrinizi dinliyoruz, ürüne dönüştürüyoruz', en: 'We listen to your idea, we turn it into a product' }
const OG_LOCALE = { tr: 'tr_TR', en: 'en_US' }
const OG_ALT = { tr: 'HypTech Studio: fikrinizi dinliyoruz, ürüne dönüştürüyoruz', en: 'HypTech Studio: we listen to your idea, we turn it into a product' }
const LD_DESC = {
  tr: 'Sosyal medya yönetimi, web siteleri, mobil uygulamalar, özel yazılım, yapay zeka ve otomasyon üzerine çalışan dijital ürün stüdyosu.',
  en: 'Digital product studio for social media management, websites, mobile apps, custom software, AI and automation.',
}
const kindOf = (key) => SERVICES.find((s) => s.key === key)?.kind

const url = (path) => SITE + (path === '/' ? '/' : path)

// key: a ROUTES key, or null for the 404 page.
export function buildHead(lang, key, t) {
  const ogImage = `${SITE}/og-${lang}.jpg`
  if (key === null) {
    return { lang, key, title: `${NAME} | 404`, description: t.meta.home, robots: 'noindex', canonical: null, alternates: [], ogLocale: OG_LOCALE[lang], ogImage, ogAlt: OG_ALT[lang], ogUrl: `${SITE}/`, crumbs: [], service: null }
  }
  const canonical = url(ROUTES[key][lang])
  const kind = kindOf(key)
  const pageName = key === 'home' ? null : kind ? t.svc[kind].title : t.nav[key]
  // inner pages lead with what the page is about, the brand follows; home leads with the brand
  const title = key === 'home' ? `${NAME} | ${TAGLINE[lang]}` : `${t.meta.titles[key] ?? pageName} | ${NAME}`
  // breadcrumb trail for structured data: home, (services), this page
  const crumbs = key === 'home' ? [] : [
    { name: t.nav.home, url: url(ROUTES.home[lang]) },
    ...(kind ? [{ name: t.nav.services, url: url(ROUTES.services[lang]) }] : []),
    { name: kind ? t.svc[kind].name : t.nav[key], url: canonical },
  ]
  return {
    lang,
    key,
    title,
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
    crumbs,
    service: kind ? { name: t.svc[kind].title, description: t.meta[key], url: canonical } : null,
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function headHtml(h) {
  const other = h.lang === 'tr' ? 'en' : 'tr'
  const org = {
    '@type': 'ProfessionalService',
    '@id': `${SITE}/#org`,
    name: NAME,
    alternateName: ['HypTech', 'hyptech'],
    url: `${SITE}/`,
    logo: `${SITE}/favicon-512.png`,
    image: h.ogImage,
    description: LD_DESC[h.lang],
    slogan: TAGLINE[h.lang],
    email: 'hello@hyptech.studio',
    telephone: '+905462672605',
    address: { '@type': 'PostalAddress', addressLocality: 'Konyaaltı, Antalya', addressCountry: 'TR' },
    availableLanguage: ['tr', 'en'],
    knowsAbout: ['Social media management', 'Web development', 'Mobile app development', 'Custom software', 'AI tools', 'Business automation'],
    sameAs: ['https://www.instagram.com/hyptechstudio/'],
  }
  const graph = [org]
  if (h.service) {
    graph.push({
      '@type': 'Service',
      name: h.service.name,
      description: h.service.description,
      url: h.service.url,
      provider: { '@id': `${SITE}/#org` },
      areaServed: 'TR',
      availableLanguage: ['tr', 'en'],
    })
  }
  if (h.crumbs?.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: h.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
    })
  }
  const ld = { '@context': 'https://schema.org', '@graph': graph }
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
    `<meta name="twitter:title" content="${esc(h.title)}">`,
    `<meta name="twitter:description" content="${esc(h.description)}">`,
    `<meta name="twitter:image" content="${h.ogImage}">`,
    `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
    // Turkish pages draw ş ğ İ from the small subsets (see styles.css): fetch them with the first fonts
    ...(h.lang === 'tr' ? ['outfit', 'inter'].map((f) => `<link rel="preload" href="/fonts/${f}-tr-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`) : []),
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
  set('meta[name="twitter:title"]', mk('meta', { name: 'twitter:title' }), 'content', h.title)
  set('meta[name="twitter:description"]', mk('meta', { name: 'twitter:description' }), 'content', h.description)
  set('meta[name="twitter:image"]', mk('meta', { name: 'twitter:image' }), 'content', h.ogImage)
  head.querySelector('meta[name="robots"]')?.remove()
  if (h.robots) set('meta[name="robots"]', mk('meta', { name: 'robots' }), 'content', h.robots)
  head.querySelector('link[rel="canonical"]')?.remove()
  if (h.canonical) set('link[rel="canonical"]', mk('link', { rel: 'canonical' }), 'href', h.canonical)
  head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
  h.alternates.forEach((a) => head.appendChild(Object.assign(document.createElement('link'), { rel: 'alternate', hreflang: a.hreflang, href: a.href })))
}
