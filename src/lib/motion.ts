import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger }

const query = '(prefers-reduced-motion: reduce)'

export function useReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
  )
}

let lenis: Lenis | null = null

export function useSmoothScroll(reduced: boolean) {
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    if (reduced) return
    const instance = new Lenis({ lerp: 0.09 })
    lenis = instance
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      lenis = null
    }
  }, [reduced])
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.6 })
  else window.scrollTo({ top: y })
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY)
}

export function lockScroll(locked: boolean) {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  if (locked) lenis?.stop()
  else lenis?.start()
}

/** Run GSAP setup scoped to a root element; everything is reverted on unmount. */
export function useScene<T extends HTMLElement>(setup: (root: T) => void | (() => void), enabled: boolean) {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || !enabled) return
    let cleanup: void | (() => void)
    const context = gsap.context(() => {
      cleanup = setup(root)
    }, root)
    return () => {
      cleanup?.()
      context.revert()
    }
    // setup is intentionally run once per enable/disable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])
  return ref
}
