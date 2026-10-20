// Runs in front of the Turkish pages only (see run_worker_first in wrangler.jsonc). Order of decision:
// 1. the language the visitor picked in the switch (hyp-lang cookie, set by src/prefs.js) always wins, in either direction;
// 2. otherwise a visitor from outside Türkiye lands on the English version of the page they asked for.
// The country comes from the request itself (Cloudflare adds it) and is not kept. Search engines and link previews
// are never redirected, so the Turkish pages stay crawlable and shareable.
import { ROUTES, keyFromPath, langFromPath } from '../src/routes.js'

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|skype|discord|embedly|lighthouse|pagespeed|headless|curl|wget/i

// '' (no country), XX (unknown) and T1 (Tor) are left alone, like Türkiye itself
const STAY = new Set(['TR', 'XX', 'T1', ''])

export function englishFor(request) {
  if (request.method !== 'GET') return null
  const ua = request.headers.get('user-agent') || ''
  if (!ua || BOT.test(ua)) return null
  if (!(request.headers.get('accept') || '').includes('text/html')) return null

  const url = new URL(request.url)
  if (langFromPath(url.pathname) === 'en') return null
  const key = keyFromPath(url.pathname)
  if (!key) return null

  const pref = (request.headers.get('cookie') || '').match(/(?:^|; )hyp-lang=(tr|en)/)?.[1]
  if (pref === 'tr') return null
  if (pref === 'en') return ROUTES[key].en + url.search

  const country = (request.cf?.country || '').toUpperCase()
  if (STAY.has(country)) return null
  const from = request.headers.get('referer')
  if (from) { try { if (new URL(from).origin === url.origin) return null } catch { /* ignore a malformed referer */ } }

  return ROUTES[key].en + url.search
}

export default {
  async fetch(request, env) {
    const to = englishFor(request)
    if (to) return new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'private, no-store', Vary: 'Cookie, Referer, User-Agent' } })
    return env.ASSETS.fetch(request)
  },
}
