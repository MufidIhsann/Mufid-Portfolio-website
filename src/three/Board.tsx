import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { C, Instances, Slab, canvasTexture, materials, random, type Item } from './kit'
import Traces, { type Route } from './Traces'

const box = new THREE.BoxGeometry(1, 1, 1)
const capsule = new RoundedBoxGeometry(1.7, 0.3, 0.62, 4, 0.15)
const rounded = new RoundedBoxGeometry(1, 1, 1, 3, 0.09)

/** Areas reserved for hero props, so the scattered parts never intersect them. */
const KEEP_OUT: [number, number, number, number][] = [
  [0, 0, 6, 5],
  [-10, 1, 3.4, 3.4],
  [9.5, 3.5, 3.4, 3.4],
  [8, -7, 3.4, 3],
  [-7.5, -8, 3.6, 3],
  [0, 9, 4, 3],
  [0, -26, 9, 8],
  [0, -52, 16, 9],
]
const free = (x: number, z: number, pad = 0) =>
  KEEP_OUT.every(([cx, cz, w, d]) => Math.abs(x - cx) > w + pad || Math.abs(z - cz) > d + pad)

/** PCB routing: straight runs joined by 45 degree turns, laid in parallel bundles. */
function routes(seed: number, count: number, lanes: number, y: number) {
  const r = random(seed)
  const out: Route[] = []
  for (let i = 0; i < count; i++) {
    const x = (r() - 0.5) * 50
    const z = 14 - r() * 82
    const a = 4 + r() * 9
    const turn = (1.5 + r() * 3) * (r() > 0.5 ? 1 : -1)
    const b = 4 + r() * 9
    const alongX = r() > 0.5
    for (let l = 0; l < lanes; l++) {
      const o = l * 0.24
      const pts: [number, number][] = [
        [x, z + o],
        [x + a - o * 0.4, z + o],
        [x + a + Math.abs(turn) - o * 0.4, z + turn + o],
        [x + a + Math.abs(turn) + b, z + turn + o],
      ]
      out.push(pts.map(([u, v]) => (alongX ? [u, y, v] : [v * 0.6 - 4, y, u - 24])))
    }
  }
  return out
}

function Ground() {
  const map = useMemo(() => {
    const t = canvasTexture(256, 256, (g) => {
      g.fillStyle = '#0d0e10'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = '#1a1c20'
      for (let x = 8; x < 256; x += 16) for (let y = 8; y < 256; y += 16) g.fillRect(x, y, 5, 5)
      g.strokeStyle = '#141619'
      g.lineWidth = 2
      g.strokeRect(0, 0, 256, 256)
    })
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(40, 56)
    return t
  }, [])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, -24]}>
      <planeGeometry args={[110, 150]} />
      <meshStandardMaterial map={map} metalness={0.55} roughness={0.55} />
    </mesh>
  )
}

/** Rows of small square data lights that breathe at their own pace. */
function DataDots({ count }: { count: number }) {
  const items = useMemo(() => {
    const r = random(91)
    const list: Item[] = []
    while (list.length < count) {
      const x = Math.round((r() - 0.5) * 54)
      const z = Math.round(14 - r() * 82)
      const n = 5 + Math.floor(r() * 16)
      for (let i = 0; i < n && list.length < count; i++) {
        const px = x + i * 0.36
        if (!free(px, z)) continue
        const bright = r() > 0.86
        list.push({
          p: [px, 0.03, z],
          s: [0.13, 0.03, 0.13],
          c: new THREE.Color(bright ? C.cyan : C.blue).multiplyScalar(bright ? 2.4 : 0.55),
        })
      }
    }
    return list
  }, [count])
  const material = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), [])
  return <Instances items={items} geometry={box} material={material} />
}

function Scatter({ count }: { count: number }) {
  const [bodies, pins, blocks] = useMemo(() => {
    const r = random(7)
    const bodies: Item[] = []
    const pins: Item[] = []
    const blocks: Item[] = []
    let tries = 0
    while (bodies.length < count && tries++ < count * 12) {
      const x = (r() - 0.5) * 48
      const z = 14 - r() * 82
      if (!free(x, z, 0.8)) continue
      const turned = r() > 0.6
      for (const k of [0, 1]) {
        const px = x + (turned ? k * 0.85 : 0)
        const pz = z + (turned ? 0 : k * 0.85)
        bodies.push({ p: [px, 0.24, pz], r: [0, turned ? Math.PI / 2 : 0, 0] })
        for (const e of [-0.45, -0.2, 0.2, 0.45]) {
          pins.push({
            p: [px + (turned ? 0.38 : e), 0.07, pz + (turned ? e : 0.38)],
            s: [0.09, 0.12, 0.09],
          })
        }
      }
      if (r() > 0.55) {
        const bx = x + 2 + r() * 2
        const bz = z + (r() - 0.5) * 3
        if (free(bx, bz, 1)) {
          const w = 0.8 + r() * 1.8
          const h = 0.2 + r() * 0.5
          blocks.push({ p: [bx, h / 2, bz], s: [w, h, 0.8 + r() * 1.4] })
          for (let i = 0; i < 6; i++) blocks.push({ p: [bx - w / 2 + 0.1 + (i * (w - 0.2)) / 5, h + 0.12, bz], s: [0.07, 0.24, 0.7] })
        }
      }
    }
    return [bodies, pins, blocks]
  }, [count])
  return (
    <>
      <Instances items={bodies} geometry={capsule} material={materials.gloss} />
      <Instances items={pins} geometry={box} material={materials.silver} />
      <Instances items={blocks} geometry={rounded} material={materials.satin} />
    </>
  )
}

/** A raised processor with a lit socket and rows of pins. */
export function Chip({ position, size = 4 }: { position: [number, number, number]; size?: number }) {
  const pins = useMemo(() => {
    const list: Item[] = []
    const h = size / 2 + 0.22
    for (let i = 0; i < 12; i++) {
      const t = -size / 2 + 0.45 + (i * (size - 0.9)) / 11
      list.push({ p: [t, 0.12, h], s: [0.1, 0.1, 0.5] }, { p: [t, 0.12, -h], s: [0.1, 0.1, 0.5] })
      list.push({ p: [h, 0.12, t], s: [0.5, 0.1, 0.1] }, { p: [-h, 0.12, t], s: [0.5, 0.1, 0.1] })
    }
    return list
  }, [size])
  return (
    <group position={position}>
      <Slab size={[size, 0.45, size]} cut={size * 0.14} />
      <Instances items={pins} geometry={box} material={materials.silver} />
      <Slab size={[size * 0.56, 0.3, size * 0.56]} cut={size * 0.1} position={[0, 0.5, 0]} material={materials.satin} />
      <mesh position={[0, 0.88, 0]} material={materials.glowBlue}>
        <cylinderGeometry args={[size * 0.14, size * 0.14, 0.06, 32]} />
      </mesh>
      <mesh position={[0, 0.9, 0]} rotation-x={Math.PI / 2} material={materials.steel}>
        <torusGeometry args={[size * 0.17, 0.07, 10, 40]} />
      </mesh>
    </group>
  )
}

export function Memory({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const chips = useMemo<Item[]>(
    () =>
      [0, 1, 2].flatMap((stick) =>
        [-1.65, -0.55, 0.55, 1.65].map((x): Item => ({ p: [x, 0.95, stick * 0.75 - 0.66], s: [0.85, 0.75, 0.12] })),
      ),
    [],
  )
  return (
    <group position={position} rotation-y={rotation}>
      <Slab size={[5.4, 0.25, 2.8]} />
      {[-0.75, 0, 0.75].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 0.95, 0]} material={materials.steel}>
            <boxGeometry args={[4.6, 1.3, 0.1]} />
          </mesh>
          <mesh position={[0, 1.64, 0]} material={materials.glow}>
            <boxGeometry args={[4.4, 0.04, 0.05]} />
          </mesh>
        </group>
      ))}
      <Instances items={chips} geometry={box} material={materials.gloss} />
    </group>
  )
}

export function Server({ position, height = 3 }: { position: [number, number, number]; height?: number }) {
  const units = Math.round(height / 0.55)
  const slits = useMemo(() => {
    const r = random(Math.round(position[0] * 13 + position[2] * 7) + 999)
    const list: Item[] = []
    for (let u = 0; u < units; u++) {
      for (let i = 0; i < 4; i++) {
        if (r() > 0.55) continue
        list.push({
          p: [-0.6 + i * 0.3, 0.4 + u * 0.55, 1.13],
          s: [0.16, 0.05, 0.04],
          c: new THREE.Color(r() > 0.3 ? C.cyan : C.blue).multiplyScalar(2.4),
        })
      }
    }
    return list
  }, [position, units])
  const lamp = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), [])
  return (
    <group position={position}>
      {Array.from({ length: units }, (_, u) => (
        <mesh key={u} position={[0, 0.4 + u * 0.55, 0]} geometry={rounded} material={u % 2 ? materials.satin : materials.gloss} scale={[1.9, 0.48, 2.2]} />
      ))}
      <Instances items={slits} geometry={box} material={lamp} />
    </group>
  )
}

/** A puzzle cube whose top layer turns now and then, not constantly. */
export function TechCube({ position }: { position: [number, number, number] }) {
  const layer = useRef<THREE.Group>(null)
  const tones = [materials.gloss, materials.blue, materials.satin, materials.gloss]
  useFrame(({ clock }) => {
    const t = clock.elapsedTime / 3.2
    const step = Math.floor(t)
    const f = Math.min(1, (t - step) / 0.28)
    if (layer.current) layer.current.rotation.y = (step + f * f * (3 - 2 * f)) * (Math.PI / 2)
  })
  const cube = (x: number, y: number, z: number) => (
    <mesh key={`${x}${y}${z}`} position={[x * 0.62, y * 0.62, z * 0.62]} geometry={rounded} material={tones[Math.abs(x * 3 + y * 5 + z * 7) % 4]} scale={0.56} />
  )
  const cells = [-1, 0, 1]
  return (
    <group position={position}>
      <Slab size={[4.2, 0.4, 4.2]} />
      <mesh position={[0, 0.7, 0]} material={materials.glowBlue}>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 32]} />
      </mesh>
      <group position={[0, 2.1, 0]} rotation-y={0.5}>
        {[-1, 0].map((y) => cells.map((x) => cells.map((z) => cube(x, y, z))))}
        <group ref={layer}>{cells.map((x) => cells.map((z) => cube(x, 1, z)))}</group>
      </group>
    </group>
  )
}

export default function Board({ mobile }: { mobile: boolean }) {
  const glowing = useMemo(() => routes(31, mobile ? 18 : 34, 2, 0.05), [mobile])
  const copper = useMemo(() => routes(57, mobile ? 30 : 60, 3, 0.012), [mobile])
  const tracks = useMemo(() => {
    const items: Item[] = []
    copper.forEach((route) => {
      for (let i = 0; i < route.length - 1; i++) {
        const [ax, ay, az] = route[i]
        const [bx, , bz] = route[i + 1]
        const length = Math.hypot(bx - ax, bz - az)
        items.push({ p: [(ax + bx) / 2, ay, (az + bz) / 2], s: [length + 0.08, 0.05, 0.09], r: [0, -Math.atan2(bz - az, bx - ax), 0] })
      }
    })
    return items
  }, [copper])
  return (
    <group>
      <Ground />
      <Instances items={tracks} geometry={box} material={materials.steel} />
      <Traces routes={glowing} width={0.06} base={0.1} />
      <DataDots count={mobile ? 700 : 1800} />
      <Scatter count={mobile ? 90 : 190} />
      <Chip position={[-10, 0, 1]} size={5} />
      <Chip position={[0, 0, 9]} size={4} />
      <TechCube position={[9.5, 0, 3.5]} />
      <Memory position={[-7.5, 0, -8]} rotation={0.5} />
      <Memory position={[13, 0, -17]} rotation={-Math.PI / 2} />
      <Server position={[7, 0, -7]} height={3.4} />
      <Server position={[9.4, 0, -7]} height={2.4} />
      <Server position={[-14, 0, -12]} height={3} />
      <Server position={[-11.6, 0, -23]} height={4} />
      <Server position={[-11.6, 0, -26]} height={4} />
      <Server position={[-11.6, 0, -29]} height={3} />
      <Chip position={[12, 0, -30]} size={5} />
      <Chip position={[-18, 0, -44]} size={4} />
      <Memory position={[16, 0, -46]} rotation={-0.4} />
      <TechCube position={[-17, 0, -58]} />
    </group>
  )
}
