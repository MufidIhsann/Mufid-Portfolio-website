import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { journey, smooth } from '../lib/journey'
import { setState } from '../lib/store'
import Board from './Board'
import Constellation, { SPHERE_AT } from './Constellation'
import Core from './Core'
import Ecosystem from './Ecosystem'
import Helix, { HELIX_AT } from './Helix'
import { C, glowTexture, random } from './kit'
import Laptop from './Laptop'
import Portal, { PORTAL_AT } from './Portal'

type Vec = [number, number, number]
type Key = { id: string; at: number; pos: Vec; look: Vec }

const near = (p: THREE.Vector3, x: number, y: number, z: number): Vec => [p.x + x, p.y + y, p.z + z]

/** The camera route. `at` is how far through that section the pose is reached. */
function keys(narrow: boolean): Key[] {
  const h = HELIX_AT
  const s = SPHERE_AT
  const p = PORTAL_AT
  return [
    { id: 'home', at: 0, pos: narrow ? [13, 19, 19] : [14.5, 16, 17], look: narrow ? [0, 0.2, 2.4] : [1.6, 1.6, 0.4] },
    { id: 'ai', at: 0, pos: [12, 12, -10], look: narrow ? [0, 1.6, -26] : [-4.4, 3.2, -26] },
    { id: 'ai', at: 1, pos: [-6, 9.5, -10], look: narrow ? [0, 1.6, -26] : [-4, 3.4, -26] },
    { id: 'stack', at: 0, pos: narrow ? [0, 30, -28] : [5, 21, -29], look: narrow ? [0, 0, -50] : [0, 0.5, -54.5] },
    { id: 'stack', at: 1, pos: narrow ? [0, 28, -30] : [-5, 20, -30], look: narrow ? [0, 0, -50] : [0, 0.5, -54.5] },
    { id: 'certificates', at: 0, pos: [0, 15, -64], look: [0, 9, -100] },
    { id: 'certificates', at: 1, pos: [0, 12, -66], look: [0, 6, -100] },
    { id: 'projects', at: 0, pos: near(h, 0, 0, 22), look: near(h, narrow ? 0 : -4, narrow ? -1.8 : 0, 0) },
    { id: 'projects', at: 1, pos: near(h, 0, 0, 22), look: near(h, narrow ? 0 : -4, narrow ? -1.8 : 0, 0) },
    { id: 'experience', at: 0, pos: near(s, 0, 0, 23), look: near(s, narrow ? 0 : -2.6, 0, 0) },
    { id: 'experience', at: 1, pos: near(s, 0, 0, 23), look: near(s, narrow ? 0 : -1.4, 0, 0) },
    { id: 'contact', at: 0, pos: near(p, 0, 0, 11), look: near(p, 0, 0, 0) },
    { id: 'contact', at: 1, pos: near(p, 0, 0, narrow ? 40 : 27), look: near(p, 0, 0, 0) },
  ]
}

function Rig() {
  const look = useRef(new THREE.Vector3(0, 1, 0))
  const pointer = useRef({ x: 0, y: 0 })
  const started = useRef(false)
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() }), [])
  const tracks = useMemo(() => ({ wide: keys(false), narrow: keys(true) }), [])

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  useFrame(({ camera, size, clock }, delta) => {
    const list = size.width < 768 ? tracks.narrow : tracks.wide
    const y = window.scrollY
    const stop = (k: Key) => {
      const range = journey.range[k.id]
      return range ? range[0] + (range[1] - range[0]) * k.at : 0
    }
    let i = 0
    while (i < list.length - 2 && y > stop(list[i + 1])) i++
    const from = list[i]
    const to = list[i + 1]
    const span = stop(to) - stop(from)
    const t = span > 0 ? smooth((y - stop(from)) / span) : 0
    tmp.pos.set(...from.pos).lerp(tmp.a.set(...to.pos), t)
    tmp.look.set(...from.look).lerp(tmp.b.set(...to.look), t)

    // taller screens need to stand further back
    const aspect = size.width / size.height
    if (aspect < 1.25 && from.id !== 'contact') {
      tmp.pos.sub(tmp.look).multiplyScalar(1 + (1.25 - aspect) * 0.55).add(tmp.look)
    }
    // a slow drift plus mouse parallax
    const drift = Math.sin(clock.elapsedTime * 0.13) * 0.45
    tmp.pos.x += pointer.current.x * 1.1 + drift
    tmp.pos.y += -pointer.current.y * 0.7

    const k = started.current ? 1 - Math.exp(-delta * 4.2) : 1
    started.current = true
    camera.position.lerp(tmp.pos, k)
    look.current.lerp(tmp.look, k)
    camera.lookAt(look.current)
  })
  return null
}

/** Only draw a region of the universe while the camera is close to it. */
function Zone({ centre, reach, children }: { centre: Vec; reach: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const c = useMemo(() => new THREE.Vector3(...centre), [centre])
  useFrame(({ camera }) => {
    if (ref.current) ref.current.visible = camera.position.distanceTo(c) < reach
  })
  return <group ref={ref}>{children}</group>
}

/** Html labels ignore group visibility, so zones that have them are unmounted instead. */
function Near({ section, neighbours, children }: { section: string; neighbours: string[]; children: ReactNode }) {
  const [on, setOn] = useState(false)
  useFrame(() => {
    const y = window.scrollY + window.innerHeight / 2
    const close = [section, ...neighbours].some((id) => {
      const el = document.getElementById(id)
      return el && y >= el.offsetTop - window.innerHeight && y <= el.offsetTop + el.offsetHeight + window.innerHeight
    })
    if (close !== on) setOn(!!close)
  })
  return on ? <>{children}</> : null
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const geometry = useMemo(() => {
    const r = random(9)
    const position = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) position.set([(r() - 0.5) * 60, (r() - 0.5) * 40, (r() - 0.5) * 60], i * 3)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(position, 3))
    return geo
  }, [count])
  useFrame(({ camera, clock }) => {
    // the dust wraps around the camera so it is present in every region
    const p = ref.current
    if (!p) return
    p.position.set(camera.position.x, camera.position.y + Math.sin(clock.elapsedTime * 0.1) * 0.6, camera.position.z - 14)
    p.rotation.y = clock.elapsedTime * 0.008
  })
  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial size={0.09} map={glowTexture} color="#9aa8bd" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

/** Fades the page in once the first frames are on screen. */
function Ready() {
  const frames = useRef(0)
  useFrame(() => {
    if (++frames.current === 3) setState({ ready: true })
  })
  return null
}

export default function World({ embedded }: { embedded?: Record<string, string> }) {
  const mobile = useMemo(() => window.matchMedia('(max-width: 767px), (pointer: coarse)').matches, [])
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.6))
  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 32, near: 0.5, far: 220, position: [14.5, 16, 17] }}
      gl={{ antialias: mobile, powerPreference: 'high-performance' }}
      eventSource={document.getElementById('root')!}
      eventPrefix="client"
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <color attach="background" args={[C.black]} />
      <fog attach="fog" args={[C.black, 34, 92]} />
      <ambientLight intensity={0.35} color="#c2cad8" />
      <directionalLight position={[8, 16, 6]} intensity={1.1} color={C.ice} />
      <directionalLight position={[-12, 8, -8]} intensity={0.9} color={C.blue} />
      <pointLight position={[0, 6, 2]} intensity={22} distance={18} color={C.blue} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.3} color={C.blue} position={[-8, 4, -4]} scale={[10, 3, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={1.4} color={C.cyan} position={[9, 3, 2]} scale={[6, 2, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={1.1} color={C.ice} position={[0, 10, 4]} scale={[12, 6, 1]} target={[0, 0, 0]} />
      </Environment>
      <Rig />
      <Zone centre={[0, 0, -26]} reach={95}>
        <Board mobile={mobile} />
        <Laptop />
        <Core mobile={mobile} />
      </Zone>
      <Near section="stack" neighbours={['ai']}>
        <Ecosystem />
      </Near>
      <Near section="projects" neighbours={[]}>
        <Helix embedded={embedded} />
      </Near>
      <Near section="experience" neighbours={[]}>
        <Constellation mobile={mobile} />
      </Near>
      <Zone centre={[PORTAL_AT.x, PORTAL_AT.y, PORTAL_AT.z]} reach={75}>
        <Portal mobile={mobile} />
      </Zone>
      <Dust count={mobile ? 350 : 900} />
      <Ready />
      {!mobile && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur intensity={0.25} luminanceThreshold={0.95} luminanceSmoothing={0.2} />
          <Vignette offset={0.25} darkness={0.65} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
