# HypTech Studio — Website

Website of **HypTech Studio**, a small web development studio in Antalya building websites, web apps and AI-assisted products.

**Live:** [hyptech.studio](https://hyptech.studio)

## Highlights

- **Static HTML for every page, rendered with React:** the build runs a client build, an SSR build and a prerender script, so each route ships as complete HTML (fast first paint, fully crawlable) and hydrates afterwards.
- **Geo-aware language at the edge:** a Cloudflare Worker in front of the Turkish pages sends visitors from outside Türkiye to the English version. An explicit language choice (cookie) always wins, and crawlers and link previews are never redirected, so both languages stay indexable.
- **3D hero** with Three.js, deferred so it never blocks the first render; GSAP and Lenis for scroll motion.
- **Technical SEO:** keyword-first titles, per-page metadata and Open Graph images, sitemap with `lastmod`, `llms.txt` for AI search engines, structured headings.
- **Performance work:** Turkish font subsets, lazy 3D scene, long-lived image caching.
- Privacy-friendly analytics (Cloudflare Web Analytics) allowed through a strict CSP.

## Tech stack

| | |
|---|---|
| UI | React 19, React Router 7 |
| Build | Vite 7 (client + SSR) and a prerender script |
| Motion / 3D | Three.js, GSAP, Lenis |
| Edge | Cloudflare Workers (static assets + language routing) |

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # client build, SSR build, prerender into dist/
```

## Structure

```
src/          pages, components, routes, i18n (tr / en), motion
worker/       Cloudflare Worker: language redirect in front of the static site
scripts/      prerender, Open Graph image and social cover rendering
brand/        social media post sources
```

---

Built by [Ulaş Çetin](https://github.com/ulsctnn)
