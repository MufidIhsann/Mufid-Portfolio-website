import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { C, Instances, Slab, glowTexture, hdr, materials, random, type Item } from './kit'
import Traces, { type Route } from './Traces'

const sphere = new THREE.IcosahedronGeometry(0.17, 2)
const LAYERS = [
  { y: 2.5, r: 1.5, n: 6 },
  { y: 4, r: 2.9, n: 10 },
  { y: 5.6, r: 2.9, n: 10 },
  { y: 7, r: 1.4, n: 5 },
]

const linkVertex = /* glsl */ `
  attribute float aT;
  attribute float aSeed;
  varying float vT;
  varying float vSeed;
  void main() {
    vT = aT;
    vSeed = aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const linkFragment = /* glsl */ `
  uniform float uTime;
  varying float vT;
  varying float vSeed;
  void main() {
    float head = fract(uTime * (0.2 + vSeed * 0.35) + vSeed);
    float pulse = smoothstep(0.16, 0.0, abs(vT - head)) * step(0.55, vSeed);
    vec3 c = mix(vec3(0.03, 0.35, 1.0), vec3(0.0, 0.81, 1.0), pulse);
    gl_FragColor = vec4(c * (0.5 + pulse * 3.0), 0.22 + pulse);
  }
`

function Network() {
  const group = useRef<THREE.Group>(null)
  const { nodes, links } = useMemo(() => {
    const layers = LAYERS.map((layer, l) =>
      Array.from({ length: layer.n }, (_, i) => {
        const a = (i / layer.n) * Math.PI * 2 + l * 0.35
        return new THREE.Vector3(Math.cos(a) * layer.r, layer.y, Math.sin(a) * layer.r)
      }),
    )
    const r = random(12)
    const position: number[] = []
    const t: number[] = []
    const seed: number[] = []
    for (let l = 0; l < layers.length - 1; l++) {
      for (const a of layers[l]) {
        for (const b of layers[l + 1]) {
          if (a.distanceTo(b) > 4.6 && r() > 0.12) continue
          const s = r()
          position.push(a.x, a.y, a.z, b.x, b.y, b.z)
          t.push(0, 1)
          seed.push(s, s)
        }
      }
    }
    const links = new THREE.BufferGeometry()
    links.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    links.setAttribute('aT', new THREE.Float32BufferAttribute(t, 1))
    links.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1))
    const nodes: Item[] = layers.flat().map((v, i) => ({ p: [v.x, v.y, v.z], c: hdr(i % 4 === 0 ? C.ice : C.cyan, 1.1) }))
    return { nodes, links }
  }, [])
  const linkMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: linkVertex,
        fragmentShader: linkFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const nodeMaterial = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), [])
  useFrame((_, delta) => {
    linkMaterial.uniforms.uTime.value += delta
    if (group.current) group.current.rotation.y += delta * 0.09
  })
  return (
    <group ref={group}>
      <lineSegments geometry={links} material={linkMaterial} />
      <Instances items={nodes} geometry={sphere} material={nodeMaterial} />
    </group>
  )
}

function Orbit({ radius, tilt, speed }: { radius: number; tilt: [number, number, number]; speed: number }) {
  const spin = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (spin.current) spin.current.rotation.y += delta * speed
  })
  return (
    <group position={[0, 4.7, 0]} rotation={tilt}>
      <group ref={spin}>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[radius, 0.028, 8, 160]} />
          <meshBasicMaterial color={hdr(C.blue, 1.1)} toneMapped={false} />
        </mesh>
        {[0, 2.3].map((a) => (
          <mesh key={a} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]} material={materials.glow}>
            <boxGeometry args={[0.22, 0.22, 0.22]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Data motes rising from the processor. */
function Rising({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const r = random(44)
    const position = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2
      const d = Math.sqrt(r()) * 3
      position.set([Math.cos(a) * d, r() * 9, Math.sin(a) * d], i * 3)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(position, 3))
    return geo
  }, [count])
  useFrame((_, delta) => {
    const p = geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + delta * (0.35 + (i % 7) * 0.09)
      p.setY(i, y > 9 ? 1 : y)
    }
    p.needsUpdate = true
  })
  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial size={0.11} map={glowTexture} color={hdr(C.cyan, 0.88)} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

export default function Core({ mobile }: { mobile: boolean }) {
  const ribbons = useMemo<Route[]>(
    () =>
      [-1, 1].flatMap((side) =>
        Array.from({ length: 9 }, (_, i): Route => {
          const curve = new THREE.CubicBezierCurve3(
            new THREE.Vector3(side * 3.4, 1.2, -1.2 + i * 0.3),
            new THREE.Vector3(side * 5, 2, -1.2 + i * 0.3),
            new THREE.Vector3(side * 5.6, 0.3, -1.2 + i * 0.3),
            new THREE.Vector3(side * 7.4, 0.8, -1.2 + i * 0.3),
          )
          return curve.getPoints(24).map((v) => [v.x, v.y, v.z])
        }),
      ),
    [],
  )
  return (
    <group position={[0, 0, -26]}>
      <Slab size={[10, 0.35, 8.4]} cut={1.2} />
      <Slab size={[7, 0.6, 7]} cut={1.7} position={[0, 0.45, 0]} />
      <Slab size={[5.6, 0.34, 5.6]} cut={1.5} position={[0, 1.12, 0]} material={materials.satin} />
      <mesh position={[0, 1.56, 0]}>
        <cylinderGeometry args={[2.25, 2.25, 0.06, 64]} />
        <meshBasicMaterial color={hdr(C.blue, 0.94)} toneMapped={false} />
      </mesh>
      {[1.2, 1.75, 2.45].map((r) => (
        <mesh key={r} position={[0, 1.62, 0]} rotation-x={Math.PI / 2} material={materials.glow}>
          <torusGeometry args={[r, 0.03, 8, 96]} />
        </mesh>
      ))}
      {[-3.56, 3.56].map((x) => (
        <mesh key={x} position={[x, 0.8, 0]} material={materials.glow}>
          <boxGeometry args={[0.05, 0.14, 3.2]} />
        </mesh>
      ))}
      <mesh position={[0, 0.8, 3.56]} material={materials.glow}>
        <boxGeometry args={[3.2, 0.14, 0.05]} />
      </mesh>
      {[-8, 8].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Slab size={[1.9, 0.9, 3.6]} />
          <mesh position={[0, 1.02, 0]} material={materials.steel}>
            <boxGeometry args={[1.1, 0.12, 2.6]} />
          </mesh>
        </group>
      ))}
      <Traces routes={ribbons} width={0.09} base={0.35} />
      <Network />
      <Orbit radius={4.2} tilt={[0.35, 0, 0.15]} speed={0.35} />
      <Orbit radius={4.9} tilt={[-0.5, 0, -0.25]} speed={-0.22} />
      <Orbit radius={3.5} tilt={[0.1, 0, -0.7]} speed={0.5} />
      <Rising count={mobile ? 120 : 340} />
      <pointLight position={[0, 3.4, 0]} color={C.blue} intensity={90} distance={16} />
    </group>
  )
}
