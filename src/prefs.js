// The two small first-party cookies this site sets, both only after the visitor acts: the language they picked in
// the switch (hyp-lang) and that they closed the notice (hyp-notice). Named on the privacy page and in the notice.
// hyp-lang is also read by worker/index.js so the server respects the choice before the page loads.
const YEAR = 60 * 60 * 24 * 365

export const readCookie = (name) => {
  if (typeof document === 'undefined') return ''
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return m ? decodeURIComponent(m[1]) : ''
}

const writeCookie = (name, value) => {
  try {
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${YEAR}; Path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
  } catch { /* cookies blocked: the choice simply lasts until the page is reloaded */ }
}

export const saveLang = (lang) => writeCookie('hyp-lang', lang)
export const noticeSeen = () => readCookie('hyp-notice') === '1'
export const saveNoticeSeen = () => writeCookie('hyp-notice', '1')
