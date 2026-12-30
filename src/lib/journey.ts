import { useEffect } from 'react'
import { ScrollTrigger } from './motion'

/** Scroll state read by the 3D world every frame. Plain mutable data, so scrolling never re-renders React. */
export const journey = {
  progress: {} as Record<string, number>,
  range: {} as Record<string, [number, number]>,
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smooth = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}

export function useJourney(ids: string[], onProgress: (id: string, p: number) => void) {
  useEffect(() => {
    const triggers = ids.map((id) => {
      const update = (self: ScrollTrigger) => {
        journey.progress[id] = self.progress
        journey.range[id] = [self.start, Math.max(self.end, self.start)]
        onProgress(id, self.progress)
      }
      return ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: update,
        onRefresh: update,
      })
    })
    ScrollTrigger.refresh()
    const resize = new ResizeObserver(() => ScrollTrigger.refresh())
    resize.observe(document.getElementById('content')!)
    return () => {
      resize.disconnect()
      triggers.forEach((t) => t.kill())
    }
    // the section list never changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
