import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { C, Instances, Slab, canvasTexture, glowTexture, hdr, materials, random, type Item } from './kit'

const CODE = [
  'from fastapi import FastAPI, UploadFile',
  'from model import ranker, extract',
  '',
  'app = FastAPI()',
  '',
  '@app.post("/screen")',
  'async def screen(cv: UploadFile):',
  '    text = extract(await cv.read())',
  '    features = ranker.encode(text)',
  '    score = ranker.predict(features)',
  '    return {"match": float(score)}',
  '',
  'def evaluate(model, data):',
  '    preds = model.predict(data.x)',
  '    return f1_score(data.y, preds)',
]
const TINT: [RegExp, string][] = [
  [/^(from|import|def|async|return|await)$/, '#9db4d4'],
  [/^@|^".*"$/, '#a3b9d6'],
  [/^\(|\)$/, '#ececee'],
]

function drawCode(g: CanvasRenderingContext2D, typed: number) {
  g.fillStyle = '#101215'
  g.fillRect(0, 0, 1024, 640)
  g.fillStyle = '#181b20'
  g.fillRect(0, 0, 1024, 44)
  ;['#4a6894', '#a3b9d6', '#4a4f58'].forEach((c, i) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(26 + i * 26, 22, 8, 0, Math.PI * 2)
    g.fill()
  })
  g.font = '28px "IBM Plex Mono", monospace'
  let left = typed
  CODE.forEach((line, row) => {
    if (left <= 0) return
    const visible = line.slice(0, left)
    left -= line.length + 4
    let x = 76
    g.fillStyle = '#4a4f58'
    g.fillText(String(row + 1).padStart(2, ' '), 20, 90 + row * 36)
    for (const word of visible.split(/(\s+|\(|\))/)) {
      g.fillStyle = TINT.find(([re]) => re.test(word))?.[1] ?? '#c3c7ce'
      g.fillText(word, x, 90 + row * 36)
      x += g.measureText(word).width
    }
    if (left <= 0) {
      g.fillStyle = C.cyan
      g.fillRect(x + 3, 66 + row * 36, 13, 28)
    }
  })
}

function Screen() {
  const texture = useMemo(() => canvasTexture(1024, 640, (g) => drawCode(g, 120)), [])
  const clock = useRef({ last: 0, typed: 120 })
  const total = CODE.join('').length + CODE.length * 4
  useFrame(({ clock: time }) => {
    if (time.elapsedTime - clock.current.last < 0.09) return
    clock.current.last = time.elapsedTime
    clock.current.typed = (clock.current.typed + 3) % (total + 60)
    drawCode((texture.image as HTMLCanvasElement).getContext('2d')!, clock.current.typed)
    texture.needsUpdate = true
  })
  return (
    <mesh position={[0, 2.05, 0.09]}>
      <planeGeometry args={[5.9, 3.7]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

/** A floating editor window: title bar and coloured line segments. */
function Window({ position, size, seed }: { position: [number, number, number]; size: [number, number]; seed: number }) {
  const ref = useRef<THREE.Mesh>(null)
  const map = useMemo(
    () =>
      canvasTexture(512, 320, (g) => {
        const r = random(seed)
        g.fillStyle = 'rgba(30,38,52,.92)'
        g.fillRect(0, 0, 512, 320)
        g.fillStyle = '#14171c'
        g.fillRect(0, 0, 512, 34)
        ;['#a3b9d6', '#4a6894', '#556'].forEach((c, i) => {
          g.fillStyle = c
          g.fillRect(14 + i * 24, 11, 12, 12)
        })
        for (let row = 0; row < 11; row++) {
          let x = 26 + Math.floor(r() * 3) * 24
          for (let k = 0; k < 3; k++) {
            const w = 30 + r() * 110
            g.fillStyle = ['#ececee', '#a3b9d6', '#7d93b5'][Math.floor(r() * 3)]
            g.fillRect(x, 56 + row * 23, w, 6)
            x += w + 12
            if (x > 420) break
          }
        }
      }),
    [seed],
  )
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.7 + seed) * 0.09
  })
  return (
    <mesh ref={ref} position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} transparent opacity={0.92} toneMapped={false} />
    </mesh>
  )
}

/** A hexagonal glass emblem holding a small neural graph. */
function AiSymbol({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null)
  const [ring, edges] = useMemo(() => {
    const hex = (r: number) =>
      Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos((i * Math.PI) / 3 + Math.PI / 6) * r, Math.sin((i * Math.PI) / 3 + Math.PI / 6) * r))
    const shape = new THREE.Shape(hex(1.3))
    shape.holes.push(new THREE.Path(hex(1.02)))
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 })
    geo.center()
    return [geo, new THREE.EdgesGeometry(geo, 20)]
  }, [])
  const label = useMemo(
    () =>
      canvasTexture(256, 256, (g) => {
        g.font = '700 132px "Geist Variable", sans-serif'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillStyle = '#ececee'
        g.shadowColor = '#a3b9d6'
        g.shadowBlur = 26
        g.fillText('AI', 128, 134)
      }),
    [],
  )
  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    g.position.y = position[1] + Math.sin(clock.elapsedTime * 0.9) * 0.16
    g.rotation.y = 0.45 + Math.sin(clock.elapsedTime * 0.35) * 0.45
  })
  return (
    <group ref={ref} position={position}>
      <mesh geometry={ring}>
        <meshStandardMaterial color={C.blue} emissive={C.blue} emissiveIntensity={0.59} transparent opacity={0.55} metalness={0.3} roughness={0.1} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={hdr(C.cyan, 1.32)} toneMapped={false} />
      </lineSegments>
      <mesh>
        <planeGeometry args={[1.7, 1.7]} />
        <meshBasicMaterial map={label} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <sprite scale={[4.6, 4.6, 1]} position={[0, 0, -0.4]}>
        <spriteMaterial map={glowTexture} color={C.blue} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  )
}

const bar = new THREE.BoxGeometry(1, 1, 1)

export default function Laptop() {
  const keys = useMemo<Item[]>(
    () =>
      Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 13 }, (_, col): Item => ({ p: [-2.64 + col * 0.44, 0.165, -1.3 + row * 0.42], s: [0.36, 0.05, 0.33] })),
      ).flat(),
    [],
  )
  const columns = useMemo(() => {
    const r = random(5)
    const list: Item[] = []
    for (let x = -4.4; x <= 4.4; x += 0.34) {
      for (let z = -3.2; z <= 3.2; z += 0.34) {
        const h = 0.2 + r() * r() * 1.5
        list.push({ p: [x, h / 2, z], s: [0.035, h, 0.035], c: new THREE.Color(r() > 0.9 ? C.cyan : C.blue).multiplyScalar(r() > 0.9 ? 2 : 0.6) })
      }
    }
    return list
  }, [])
  const columnMaterial = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), [])

  return (
    <group>
      <Instances items={columns} geometry={bar} material={columnMaterial} />
      <group position={[0, 1.75, 0]}>
        <Slab size={[8, 0.12, 5.8]} cut={0.8} position={[0, -0.34, 0]} material={materials.blue} />
        <RoundedBox args={[6.4, 0.26, 4.3]} radius={0.12} material={materials.satin} />
        <group position={[0, 0, -0.05]}>
          <Instances items={keys} geometry={bar} material={materials.gloss} />
        </group>
        <mesh position={[0, 0.14, 1.42]} material={materials.gloss}>
          <boxGeometry args={[2.2, 0.02, 1.05]} />
        </mesh>
        <group position={[0, 0.1, -2.1]} rotation-x={-0.2}>
          <RoundedBox args={[6.4, 4.1, 0.14]} radius={0.07} position={[0, 2.05, 0]} material={materials.gloss} />
          <Screen />
          <Window position={[-2.1, 3, 0.75]} size={[2.5, 1.55]} seed={3} />
          <Window position={[2.3, 1.55, 1.05]} size={[2.1, 1.3]} seed={8} />
        </group>
        <AiSymbol position={[0.2, 2.5, 0.4]} />
      </group>
    </group>
  )
}
