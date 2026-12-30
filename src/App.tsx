import { Component, Suspense, lazy, useState, type ReactNode } from 'react'
import Certificates from './components/Certificates'
import Contact from './components/Contact'
import Experience, { NODE_SPAN, NODE_START } from './components/Experience'
import { Hero, Intelligence, Stack } from './components/Intro'
import Nav from './components/Nav'
import Projects from './components/Projects'
import { EXPERIENCE, NAV, PROJECTS } from './data/content'
import { asset, embedded } from './lib/assets'
import { smooth, useJourney } from './lib/journey'
import { gsap, useReducedMotion, useScene, useSmoothScroll } from './lib/motion'
import { setState, useStore } from './lib/store'

const World = lazy(() => import('./three/World'))

const hasWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

/** If the 3D world cannot start, the page falls back to stills and stays fully usable. */
class Guard extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Sections({ still }: { still: boolean }) {
  useJourney(
    NAV.map((n) => n.id),
    (id, p) => {
      if (id === 'projects') {
        const raw = p * (PROJECTS.length - 1)
        const base = Math.floor(raw)
        setState({ project: Math.round(base + smooth((raw - base - 0.2) / 0.6)) })
      }
      if (id === 'experience') {
        setState({ node: p < NODE_START ? -1 : Math.min(EXPERIENCE.length - 1, Math.floor((p - NODE_START) / NODE_SPAN)) })
      }
    },
  )
  const ref = useScene<HTMLElement>((root) => {
    gsap.utils.toArray<HTMLElement>('.reveal', root).forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(0% 100% 0% 0%)', x: -24 },
        { clipPath: 'inset(0% 0% 0% 0%)', x: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } },
      )
    })
  }, !still)

  return (
    <main id="content" ref={ref} className="relative z-10">
      <Hero still={still} />
      <Intelligence still={still} />
      <Stack still={still} />
      <Certificates />
      <Projects still={still} />
      <Experience still={still} />
      <Contact still={still} />
    </main>
  )
}

export default function App() {
  const reduced = useReducedMotion()
  const [webgl, setWebgl] = useState(hasWebGL)
  const still = reduced || !webgl
  const ready = useStore((s) => s.ready)
  useSmoothScroll(reduced)

  return (
    <>
      <Nav />
      {!still && (
        <div className="world" aria-hidden="true">
          {/* a still holds the screen while the 3D chunk loads */}
          <img src={asset('fallback/hero')} alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${ready ? 'opacity-0' : 'opacity-60'}`} />
          <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}>
            <Guard onFail={() => setWebgl(false)}>
              <Suspense fallback={null}>
                <World embedded={embedded} />
              </Suspense>
            </Guard>
          </div>
        </div>
      )}
      {/* sections are rebuilt when the mode changes, so scroll triggers match the layout */}
      <Sections key={String(still)} still={still} />
    </>
  )
}
