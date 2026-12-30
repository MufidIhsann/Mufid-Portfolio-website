import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { siGithub } from 'simple-icons'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { C, glowTexture, hdr, materials, random } from './kit'

export const PORTAL_AT = new THREE.Vector3(0, -180, -90)

const RINGS = [
  { r: 5.6, tube: 0.16, speed: 0.22, tilt: [0.12, 0.1], color: C.blue },
  { r: 6.8, tube: 0.05, speed: -0.35, tilt: [-0.35, 0.2], color: C.cyan },
  { r: 8, tube: 0.1, speed: 0.12, tilt: [0.3, -0.3], color: C.blue },
  { r: 9.6, tube: 0.025, speed: -0.18, tilt: [-0.15, -0.45], color: C.cyan },
]

function Ring({ r, tube, speed, tilt, color, index }: (typeof RINGS)[number] & { index: number }) {
  const spin = useRef<THREE.Group>(null)
  const nodes = useMemo(() => {
    const rand = random(index + 30)
    return Array.from({ length: 4 }, () => rand() * Math.PI * 2)
  }, [index])
  useFrame((_, delta) => {
    if (spin.current) spin.current.rotation.z += delta * speed
  })
  return (
    <group rotation={[tilt[0], tilt[1], 0]}>
      <group ref={spin}>
        {/* broken arcs, so the rotation can be seen */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation-z={(i * Math.PI * 2) / 3}>
            <torusGeometry args={[r, tube, 10, 90, Math.PI * (0.45 + i * 0.07)]} />
            <meshBasicMaterial color={hdr(color, 1.21)} toneMapped={false} />
          </mesh>
        ))}
        <mesh>
          <torusGeometry args={[r, 0.012, 6, 160]} />
          <meshBasicMaterial color={color} transparent opacity={0.35} />
        </mesh>
        {nodes.map((a) => (
          <group key={a} position={[Math.cos(a) * r, Math.sin(a) * r, 0]}>
            <mesh material={materials.glow}>
              <icosahedronGeometry args={[0.16, 2]} />
            </mesh>
            <sprite scale={[1.4, 1.4, 1]}>
              <spriteMaterial map={glowTexture} color={color} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        ))}
      </group>
    </group>
  )
}

function Tunnel({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const geometry = useMemo(() => {
    const r = random(123)
    const position = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2
      const d = 4 + r() * 11
      position.set([Math.cos(a) * d, Math.sin(a) * d, -r() * 44 + 6], i * 3)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(position, 3))
    return geo
  }, [count])
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * 0.035
  })
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.13} map={glowTexture} color={hdr(C.cyan, 0.77)} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

/** Three floating tokens: code, mail and a network of people. */
function Tokens() {
  const group = useRef<THREE.Group>(null)
  const github = useMemo(() => {
    const parsed = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${siGithub.path}"/></svg>`)
    const geo = new THREE.ExtrudeGeometry(parsed.paths.flatMap((p) => SVGLoader.createShapes(p)), { depth: 3, bevelEnabled: false })
    geo.rotateX(Math.PI)
    geo.center()
    geo.scale(0.06, 0.06, 0.06)
    return geo
  }, [])
  const mail = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints(
        [[-0.8, 0.52], [0.8, 0.52], [0.8, -0.52], [-0.8, -0.52], [-0.8, 0.52], [0, -0.08], [0.8, 0.52]].map(([x, y]) => new THREE.Vector3(x, y, 0)),
      ),
    [],
  )
  const people = useMemo(() => {
    const p = [new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(-0.65, -0.45, 0), new THREE.Vector3(0.65, -0.45, 0)]
    return { points: p, lines: new THREE.BufferGeometry().setFromPoints([p[0], p[1], p[1], p[2], p[2], p[0]]) }
  }, [])
  const line = useMemo(() => new THREE.LineBasicMaterial({ color: hdr(C.cyan, 1.32), toneMapped: false }), [])
  useFrame(({ clock }) => {
    group.current?.children.forEach((child, i) => {
      child.position.y = [1.6, -3.4, 1.6][i] + Math.sin(clock.elapsedTime * 0.8 + i * 2) * 0.35
      child.rotation.y = Math.sin(clock.elapsedTime * 0.5 + i) * 0.5
    })
  })
  return (
    <group ref={group}>
      <group position={[-7.2, 1.6, 1]}>
        <mesh geometry={github}>
          <meshStandardMaterial color={C.ice} emissive={C.blue} emissiveIntensity={0.41} />
        </mesh>
      </group>
      <group position={[0, -3.4, 2]}>
        <lineLoop geometry={mail} material={line} />
      </group>
      <group position={[7.2, 1.6, 1]}>
        <lineSegments geometry={people.lines} material={line} />
        {people.points.map((p, i) => (
          <mesh key={i} position={p} material={materials.glow}>
            <icosahedronGeometry args={[0.17, 2]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function Portal({ mobile }: { mobile: boolean }) {
  return (
    <group position={PORTAL_AT}>
      {RINGS.map((ring, i) => (
        <Ring key={ring.r} {...ring} index={i} />
      ))}
      <Tunnel count={mobile ? 500 : 1500} />
      {!mobile && <Tokens />}
      <sprite position={[0, 0, -6]} scale={[22, 22, 1]}>
        <spriteMaterial map={glowTexture} color={C.blue} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  )
}
