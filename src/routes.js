// One place for URLs. Turkish is the default language and lives at the root, English under /en.
export const SITE = 'https://hyptech.studio'
export const LANGS = ['tr', 'en']

export const ROUTES = {
  home: { tr: '/', en: '/en' },
  services: { tr: '/hizmetler', en: '/en/services' },
  svcSocial: { tr: '/hizmetler/sosyal-medya', en: '/en/services/social-media' },
  svcWeb: { tr: '/hizmetler/web', en: '/en/services/web' },
  svcMobile: { tr: '/hizmetler/mobil', en: '/en/services/mobile' },
  svcSoftware: { tr: '/hizmetler/yazilim', en: '/en/services/software' },
  work: { tr: '/calismalar', en: '/en/work' },
  about: { tr: '/hakkimizda', en: '/en/about' },
  contact: { tr: '/iletisim', en: '/en/contact' },
  privacy: { tr: '/gizlilik', en: '/en/privacy' },
}

// The four disciplines, in the order the site shows them, and the route of each one's own page.
export const SERVICES = [
  { kind: 'social', key: 'svcSocial' },
  { kind: 'web', key: 'svcWeb' },
  { kind: 'mobile', key: 'svcMobile' },
  { kind: 'software', key: 'svcSoftware' },
]

export const langFromPath = (pathname) => (pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'tr')
export const pathFor = (lang, key) => ROUTES[key][lang]

const clean = (p) => (p.length > 1 ? p.replace(/\/$/, '') : p)
export const keyFromPath = (pathname) => {
  const p = clean(pathname)
  return Object.keys(ROUTES).find((k) => LANGS.some((l) => ROUTES[k][l] === p)) ?? null
}
