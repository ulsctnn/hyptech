// Client-only motion runtime: GSAP + ScrollTrigger driven by Lenis smooth scrolling.
// Loaded with dynamic import() from effects, so the prerender (SSR) build never touches window.
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis = null

export function initSmoothScroll() {
  if (lenis || !document.documentElement.classList.contains('fx')) return lenis
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  // the intro owns the screen first: hold the page still until it hands over
  if (document.documentElement.classList.contains('intro')) {
    lenis.stop()
    addEventListener('intro:done', () => { lenis.start(); ScrollTrigger.refresh() }, { once: true })
  }
  return lenis
}

export const getLenis = () => lenis
export { gsap, ScrollTrigger }
