import { useSyncExternalStore } from 'react'

type State = {
  tech: string | null
  project: number
  openProject: number | null
  node: number
  ready: boolean
}

let state: State = { tech: null, project: 0, openProject: null, node: -1, ready: false }
const listeners = new Set<() => void>()

export const getState = () => state

export function setState(patch: Partial<State>) {
  if ((Object.keys(patch) as (keyof State)[]).every((key) => state[key] === patch[key])) return
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

export function useStore<T>(select: (s: State) => T) {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => select(state),
  )
}
