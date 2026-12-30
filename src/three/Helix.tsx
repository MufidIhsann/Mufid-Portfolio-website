import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PROJECTS } from '../data/content'
import { journey, smooth } from '../lib/journey'
import { setState } from '../lib/store'
import { C, canvasTexture, hdr, random } from './kit'

export const HELIX_AT = new THREE.Vector3(0, -60, -90)
// a dense ribbon: thirty slats to a turn, about two turns on screen
const PER_PROJECT = 20
const STEP = (Math.PI * 2) / 30
const RISE = 0.21
const LEAD = 34
const COUNT = PROJECTS.length * PER_PROJECT + LEAD * 2
const MIDDLE = PER_PROJECT / 2

/** Cover for projects that have no screenshot yet. It says so, and shows nothing invented. */
function pendingCover(title: string, note: boolean) {
  return canvasTexture(960, 600, (g) => {
    const wash = g.createLinearGradient(0, 0, 960, 600)
    wash.addColorStop(0, '#242930')
    wash.addColorStop(1, '#141619')
    g.fillStyle = wash
    g.fillRect(0, 0, 960, 600)
    g.strokeStyle = '#30353d'
    for (let x = 0; x <= 960; x += 48) g.strokeRect(x, 0, 0.5, 600)
    for (let y = 0; y <= 600; y += 48) g.strokeRect(0, y, 960, 0.5)
    g.textAlign = 'center'
    g.fillStyle = '#ececee'
    g.font = '600 54px "Geist Variable", sans-serif'
    const words = title.split(' ')
    const lines = words.length > 3 ? [words.slice(0, 3).join(' '), words.slice(3).join(' ')] : [title]
    lines.forEach((line, i) => g.fillText(line, 480, 280 - (lines.length - 1) * 32 + i * 66))
    g.fillStyle = '#a3b9d6'
    g.font = '30px "Geist Variable", sans-serif'
    if (note) g.fillText('Screenshot not added yet', 480, 430)
  })
}

const plane = new THREE.PlaneGeometry(1, 1)
const outline = new THREE.EdgesGeometry(plane)

export default function Helix({ embedded }: { embedded?: Record<string, string> }) {
  const invalidate = useThree((s) => s.invalidate)
  const covers = useMemo(() => {
    const loader = new THREE.TextureLoader()
    return PROJECTS.map((project) => {
      // the first cover goes on the card that comes forward, the rest fill the ribbon
      if (!project.images.length) return [pendingCover(project.title, true), pendingCover(project.title, false)]
      return project.images.map((name) => {
        const t = loader.load(embedded?.[`projects/${name}`] ?? `./projects/${name}.webp`, () => invalidate())
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8
        return t
      })
    })
  }, [embedded, invalidate])
  useEffect(() => () => covers.flat().forEach((t) => t.dispose()), [covers])

  const slats = useMemo(() => {
    const r = random(3)
    return Array.from({ length: COUNT }, (_, i) => {
      const k = i - LEAD
      const project = THREE.MathUtils.clamp(Math.floor(k / PER_PROJECT), 0, PROJECTS.length - 1)
      const hero = k >= 0 && k < PROJECTS.length * PER_PROJECT && k % PER_PROJECT === MIDDLE
      const list = covers[project]
      const pending = !PROJECTS[project].images.length
      return { k, project, hero, map: hero ? list[0] : pending ? list[1] : list[Math.floor(r() * list.length)] }
    })
  }, [covers])

  const refs = useRef<(THREE.Group | null)[]>([])
  const position = useRef(0)

  useFrame(({ size }, delta) => {
    const raw = (journey.progress.projects ?? 0) * (PROJECTS.length - 1)
    const base = Math.floor(raw)
    const target = base + smooth((raw - base - 0.2) / 0.6)
    position.current += (target - position.current) * (1 - Math.exp(-delta * 5))
    const at = position.current
    const centre = at * PER_PROJECT + MIDDLE
    const narrow = size.width < 768
    const radius = narrow ? 3.7 : 5.8
    const axis = narrow ? 0 : 0.6
    slats.forEach((slat, i) => {
      const g = refs.current[i]
      if (!g) return
      const d = slat.k - centre
      const angle = d * STEP
      const x = axis + Math.sin(angle) * radius
      const z = Math.cos(angle) * radius - radius
      const y = -d * RISE
      // the card for the current project leaves the ribbon and faces the viewer
      const pull = slat.hero ? smooth(1 - Math.abs(slat.project - at) * 1.6) : 0
      g.position.set(THREE.MathUtils.lerp(x, axis, pull), THREE.MathUtils.lerp(y, 0, pull), THREE.MathUtils.lerp(z, narrow ? 1.5 : 2, pull))
      g.rotation.y = THREE.MathUtils.lerp(angle + Math.PI * 0.36, 0, pull)
      const w = THREE.MathUtils.lerp(2.1, 7.2, pull)
      g.scale.set(w, w * 0.625, 1)
      const mat = (g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial
      const near = 1 - THREE.MathUtils.clamp(Math.abs(d) / 55, 0, 0.75)
      mat.color.setScalar(THREE.MathUtils.lerp(near * 0.95, 1, pull))
      ;(g.children[1] as THREE.LineSegments).visible = pull > 0.02 || Math.abs(d) < 34
    })
  })

  const open = (event: ThreeEvent<MouseEvent>, project: number) => {
    if ((event.nativeEvent.target as HTMLElement | null)?.closest?.('button, a, [data-ui], header, dialog')) return
    event.stopPropagation()
    setState({ openProject: project })
  }

  return (
    <group position={HELIX_AT}>
      {slats.map((slat, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
        >
          <mesh geometry={plane} onClick={(e) => open(e, slat.project)}>
            <meshBasicMaterial map={slat.map} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
          <lineSegments geometry={outline}>
            <lineBasicMaterial color={hdr(slat.hero ? C.cyan : C.blue, slat.hero ? 0.88 : 0.6)} toneMapped={false} />
          </lineSegments>
        </group>
      ))}
    </group>
  )
}
