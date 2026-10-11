// One place for URLs. Turkish is the default language and lives at the root, English under /en.
export const SITE = 'https://hyptech.studio'
export const LANGS = ['tr', 'en']

export const ROUTES = {
  home: { tr: '/', en: '/en' },
  services: { tr: '/hizmetler', en: '/en/services' },
  work: { tr: '/calismalar', en: '/en/work' },
  about: { tr: '/hakkimizda', en: '/en/about' },
  contact: { tr: '/iletisim', en: '/en/contact' },
  privacy: { tr: '/gizlilik', en: '/en/privacy' },
}

export const langFromPath = (pathname) => (pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'tr')
export const pathFor = (lang, key) => ROUTES[key][lang]

const clean = (p) => (p.length > 1 ? p.replace(/\/$/, '') : p)
export const keyFromPath = (pathname) => {
  const p = clean(pathname)
  return Object.keys(ROUTES).find((k) => LANGS.some((l) => ROUTES[k][l] === p)) ?? null
}
