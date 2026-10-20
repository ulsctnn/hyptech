import { useEffect } from 'react'

// Runs a GSAP setup scoped to ref.current once the motion runtime has loaded.
// Skipped entirely without the `fx` class (reduced motion): the CSS then lays sections out statically.
// setup(gsap, ScrollTrigger, el) may return a cleanup; everything it creates is reverted on unmount.
export function useFx(ref, setup) {
  useEffect(() => {
    if (!document.documentElement.classList.contains('fx')) return
    let ctx, dead = false
    import('./scroll.js').then(({ gsap, ScrollTrigger, initSmoothScroll }) => {
      if (dead || !ref.current) return
      initSmoothScroll()
      ctx = gsap.context(() => setup(gsap, ScrollTrigger, ref.current), ref.current)
      ScrollTrigger.refresh()
    })
    return () => { dead = true; ctx?.revert() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
