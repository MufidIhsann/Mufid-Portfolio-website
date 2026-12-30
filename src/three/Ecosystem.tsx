import { Html } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { siDocker, siFastapi, siGithub, siJavascript, siPython, siReact, siSupabase, siTypescript } from 'simple-icons'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { TECH } from '../data/content'
import { setState, useStore } from '../lib/store'
import { C, Slab, glowTexture, hdr, materials, labelLayer } from './kit'
import Traces, { type Route } from './Traces'

// official marks come from the simple-icons package, in each brand's own colour
const LOGOS: Record<string, { path: string; color: string }> = {
  python: { path: siPython.path, color: '#3d8ed0' },
  react: { path: siReact.path, color: '#61dafb' },
  javascript: { path: siJavascript.path, color: '#f7df1e' },
  typescript: { path: siTypescript.path, color: '#3178c6' },
  fastapi: { path: siFastapi.path, color: '#05b39e' },
  github: { path: siGithub.path, color: '#ececee' },
  docker: { path: siDocker.path, color: `#${siDocker.hex}` },
  supabase: { path: siSupabase.path, color: '#3fcf8e' },
}

/** Two rows of five on a wide screen, rows of four where the screen is tall. */
function spots(narrow: boolean): [number, number][] {
  return TECH.map((_, i) => {
    if (narrow) {
      const row = Math.floor(i / 4)
      const inRow = Math.min(4, TECH.length - row * 4)
      return [((i % 4) - (inRow - 1) / 2) * 3.3, (row - 1) * 5]
    }
    const col = i % 5
    const row = Math.floor(i / 5)
    return [(col - 2) * 4.3 + (row ? 1.9 : -1.9), row * 6 - 3 + Math.abs(col - 2) * 0.5]
  })
}

function Logo({ path, color: brand, active }: { path: string; color: string; active: boolean }) {
  const color = active ? brand : '#c6cad1'
  const [geometry, edges] = useMemo(() => {
    const parsed = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`)
    const shapes = parsed.paths.flatMap((p) => SVGLoader.createShapes(p))
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 3.2, bevelEnabled: false, curveSegments: 8 })
    geo.rotateX(Math.PI)
    geo.center()
    geo.scale(0.088, 0.088, 0.088)
    return [geo, new THREE.EdgesGeometry(geo, 28)]
  }, [path])
  return (
    <>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.19} metalness={0.25} roughness={0.22} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={hdr(C.cyan, 0.99)} toneMapped={false} />
      </lineSegments>
    </>
  )
}

/** Machine learning and AI have no logo, so each gets a plain diagram of the idea. */
function Concept({ kind }: { kind: string }) {
  const { points, lines } = useMemo(() => {
    const raw =
      kind === 'ml'
        ? [[-0.9, 0.7], [-0.9, 0], [-0.9, -0.7], [0, 0.4], [0, -0.4], [0.9, 0]]
        : [[0, 0], [0, 0.95], [0.82, 0.48], [0.82, -0.48], [0, -0.95], [-0.82, -0.48], [-0.82, 0.48]]
    const pairs =
      kind === 'ml'
        ? [[0, 3], [0, 4], [1, 3], [1, 4], [2, 3], [2, 4], [3, 5], [4, 5]]
        : [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]]
    const points = raw.map(([x, y]) => new THREE.Vector3(x, y, 0))
    const lines = new THREE.BufferGeometry().setFromPoints(pairs.flatMap(([a, b]) => [points[a], points[b]]))
    return { points, lines }
  }, [kind])
  return (
    <>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={hdr(C.cyan, 0.88)} toneMapped={false} />
      </lineSegments>
      {points.map((p, i) => (
        <mesh key={i} position={p}>
          <icosahedronGeometry args={[kind === 'ai' && i === 0 ? 0.34 : 0.19, 2]} />
          <meshStandardMaterial color={C.blue} emissive={kind === 'ai' && i === 0 ? C.cyan : C.blue} emissiveIntensity={0.68} />
        </mesh>
      ))}
    </>
  )
}

const overUi = (event: ThreeEvent<PointerEvent | MouseEvent>) =>
  !!(event.nativeEvent.target as HTMLElement | null)?.closest?.('button, a, [data-ui], header, dialog')

function Node({ id, name, index, spot }: { id: string; name: string; index: number; spot: [number, number] }) {
  const active = useStore((s) => s.tech === id)
  const float = useRef<THREE.Group>(null)
  const [x, z] = spot
  useFrame(({ clock }, delta) => {
    const g = float.current
    if (!g) return
    const t = clock.elapsedTime
    const k = 1 - Math.exp(-delta * 7)
    g.position.y += (2.5 + (active ? 0.9 : Math.sin(t * 0.8 + index * 1.7) * 0.18) - g.position.y) * k
    g.scale.setScalar(g.scale.x + ((active ? 1.3 : 1) - g.scale.x) * k)
    // sway instead of spinning, so the marks stay readable
    const turn = active ? Math.sin(t * 1.6) * 0.12 : Math.sin(t * (0.3 + (index % 3) * 0.08) + index) * 0.5
    g.rotation.y += (turn - g.rotation.y) * k
  })
  return (
    <group position={[x, 0, z]}>
      <Slab size={[2.8, 0.35, 2.8]} cut={0.7} />
      <mesh position={[0, 0.46, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.85, active ? 0.08 : 0.045, 8, 48]} />
        <meshBasicMaterial color={hdr(active ? C.cyan : C.blue, active ? 1.54 : 1.1)} toneMapped={false} />
      </mesh>
      <sprite position={[0, 0.9, 0]} scale={[3.2, 1.8, 1]}>
        <spriteMaterial map={glowTexture} color={C.blue} transparent opacity={active ? 0.75 : 0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <group ref={float} position={[0, 2.5, 0]}>
        {LOGOS[id] ? <Logo {...LOGOS[id]} active={active} /> : <Concept kind={id} />}
      </group>
      <mesh
        position={[0, 2.3, 0]}
        onPointerOver={(e) => {
          if (overUi(e)) return
          e.stopPropagation()
          setState({ tech: id })
        }}
        onClick={(e) => !overUi(e) && setState({ tech: id })}
      >
        <boxGeometry args={[2.6, 3, 2]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      {active && (
        <Html portal={labelLayer} position={[0, 4.9, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <span className="node-label">{name}</span>
        </Html>
      )}
    </group>
  )
}

export default function Ecosystem() {
  const narrow = useThree((s) => s.size.width < 768)
  const layout = useMemo(() => spots(narrow), [narrow])
  const links = useMemo<Route[]>(
    () =>
      layout.map(([x, z]) => {
        const mid = z * 0.45
        return [
          [x, 0.08, z],
          [x, 0.08, mid],
          [x * 0.55, 0.08, 0],
          [0, 0.08, 0],
        ]
      }),
    [layout],
  )
  return (
    <group position={[0, 0, -52]}>
      <Traces routes={links} width={0.14} base={0.3} />
      <Slab size={[2.6, 0.5, 2.6]} cut={0.7} material={materials.satin} />
      <mesh position={[0, 0.6, 0]} material={materials.glow}>
        <cylinderGeometry args={[0.55, 0.55, 0.05, 32]} />
      </mesh>
      {TECH.map((t, i) => (
        <Node key={t.id} id={t.id} name={t.name} index={i} spot={layout[i]} />
      ))}
    </group>
  )
}
