// Turns the client build in dist/ into one static HTML file per page and language, plus 404.html and sitemap.xml.
// Run after `vite build` and `vite build --ssr src/entry-server.jsx --outDir dist-ssr` (see the "build" script).
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const dist = join(root, 'dist')
const { render, copy, buildHead, headHtml, LANGS, ROUTES, SITE } = await import(pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href)

const template = await readFile(join(dist, 'index.html'), 'utf8')
const HEAD = /<!--head:start-->[\s\S]*?<!--head:end-->/
if (!HEAD.test(template)) throw new Error('index.html is missing the head:start / head:end markers')

const page = (head, markup, ssr) =>
  template
    .replace(HEAD, `<!--head:start-->\n${headHtml(head)}\n<!--head:end-->`)
    .replace(/<html lang="[a-z]+"[^>]*>/, `<html lang="${head.lang}" data-ssr="${ssr}">`)
    .replace('<div id="root"></div>', `<div id="root">${markup}</div>`)

const out = async (file, html) => {
  const target = join(dist, file)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html)
  console.log('  ' + file)
}

for (const [key, paths] of Object.entries(ROUTES)) {
  for (const lang of LANGS) {
    const path = paths[lang]
    const head = buildHead(lang, key, copy[lang])
    await out(path === '/' ? 'index.html' : join(path, 'index.html'), page(head, render(path), 'page'))
  }
}

// Generic 404: Cloudflare serves it with a real 404 status for any unknown URL. main.jsx renders it client side.
await out('404.html', page(buildHead('tr', null, copy.tr), render('/404'), '404'))

const loc = (key, lang) => SITE + (ROUTES[key][lang] === '/' ? '/' : ROUTES[key][lang])
const urls = Object.keys(ROUTES).flatMap((key) =>
  LANGS.map((lang) => {
    const alts = [...LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${loc(key, l)}"/>`), `<xhtml:link rel="alternate" hreflang="x-default" href="${loc(key, 'tr')}"/>`]
    return `  <url>\n    <loc>${loc(key, lang)}</loc>\n    ${alts.join('\n    ')}\n  </url>`
  }),
)
await out(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
)
