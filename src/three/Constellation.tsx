import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { EXPERIENCE } from '../data/content'
import { journey, smooth } from '../lib/journey'
import { useStore } from '../lib/store'
import { C, glowTexture, hdr, random, labelLayer } from './kit'

export const SPHERE_AT = new THREE.Vector3(0, -120, -90)

// learning programs gather on one side, project experience stands apart on the other
const NODES: [number, number, number][] = [
  [-6.4, 2.6, 0.5],
  [-3.2, -2.8, 1.5],
  [0.4, 2.2, -1],
  [6.6, -0.8, 0.8],
]
const LINKS = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
]

const vertex = /* glsl */ `
  attribute vec3 aStar;
  attribute float aSeed;
  uniform float uMorph;
  uniform float uTime;
  uniform float uSize;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float t = smoothstep(aSeed * 0.45, 0.55 + aSeed * 0.45, uMorph);
    float a = uTime * 0.11 * (1.0 - t);
    vec3 s = position;
    s.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * s.xz;
    vec3 p = mix(s, aStar, t);
    // a burst outwards at the middle of the transformation
    p += normalize(position) * sin(t * 3.14159) * (1.5 + aSeed * 4.0);
    p += 0.07 * vec3(sin(uTime + aSeed * 40.0), cos(uTime * 0.8 + aSeed * 70.0), sin(uTime * 0.6 + aSeed * 20.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.5 + aSeed * aSeed * 1.6) * (20.0 / -mv.z);
    float front = smoothstep(-7.0, 7.0, s.z);
    vAlpha = mix(0.25 + front * 0.65, 0.3 + aSeed * 0.6, t);
    vColor = mix(vec3(0.03, 0.36, 1.0), vec3(0.75, 0.9, 1.0), step(0.78, aSeed));
  }
`
const fragment = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * 1.5, a);
  }
`

export default function Constellation({ mobile }: { mobile: boolean }) {
  const dpr = useThree((s) => s.viewport.dpr)
  const count = mobile ? 3200 : 9000
  const geometry = useMemo(() => {
    const r = random(77)
    const sphere = new Float32Array(count * 3)
    const star = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    const gauss = () => (r() + r() + r() - 1.5) * 0.9
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const ring = Math.sqrt(1 - y * y)
      const a = i * 2.399963
      // uneven density, like continents on the reference sphere
      const land = Math.sin(Math.cos(a) * ring * 3.1) + Math.sin(y * 4.3 + 1) + Math.sin(Math.sin(a) * ring * 5.2)
      const radius = 6.2 + (land > 0.4 ? 0.18 : 0) + gauss() * 0.1
      sphere.set([Math.cos(a) * ring * radius, y * radius, Math.sin(a) * ring * radius], i * 3)
      const kind = r()
      if (kind < 0.34) {
        const [x, ny, z] = NODES[i % NODES.length]
        const spread = 0.3 + r() * r() * 1.8
        star.set([x + gauss() * spread, ny + gauss() * spread, z + gauss() * spread], i * 3)
      } else if (kind < 0.46) {
        const [from, to] = LINKS[i % LINKS.length]
        const t = r()
        const p = [0, 1, 2].map((k) => NODES[from][k] + (NODES[to][k] - NODES[from][k]) * t + gauss() * 0.08)
        star.set(p, i * 3)
      } else {
        star.set([(r() - 0.5) * 46, (r() - 0.5) * 28, -r() * 20 + 4], i * 3)
      }
      seed[i] = r()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(sphere, 3))
    geo.setAttribute('aStar', new THREE.BufferAttribute(star, 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    return geo
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uMorph: { value: 0 }, uTime: { value: 0 }, uSize: { value: 4 } },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const lines = useMemo(
    () => new THREE.BufferGeometry().setFromPoints(LINKS.flatMap(([a, b]) => [new THREE.Vector3(...NODES[a]), new THREE.Vector3(...NODES[b])])),
    [],
  )
  const lineMaterial = useMemo(
    () => new THREE.LineBasicMaterial({ color: hdr(C.cyan, 0.66), transparent: true, opacity: 0, toneMapped: false }),
    [],
  )

  const node = useStore((s) => s.node)
  const world = useRef<THREE.Group>(null)
  const marks = useRef<THREE.Group>(null)

  useFrame(({ size }, delta) => {
    const p = journey.progress.experience ?? 0
    const morph = smooth((p - 0.1) / 0.3)
    material.uniforms.uMorph.value += (morph - material.uniforms.uMorph.value) * (1 - Math.exp(-delta * 6))
    material.uniforms.uTime.value += delta
    material.uniforms.uSize.value = 3.6 * dpr
    const m = material.uniforms.uMorph.value
    lineMaterial.opacity = smooth((m - 0.75) * 4) * 0.55
    if (marks.current) marks.current.visible = m > 0.8

    const g = world.current
    if (!g) return
    // travel toward the node being described; keep it clear of the text panel
    const narrow = size.width < 768
    const focus = node >= 0 ? NODES[node] : null
    const zoom = focus ? (narrow ? 1.05 : 1.45) : narrow ? 0.62 : 1
    const tx = focus ? -focus[0] * zoom + (narrow ? 0 : 3.6) : 0
    const ty = focus ? -focus[1] * zoom + (narrow ? 3.2 : 0) : narrow ? 1.5 : 0
    const k = 1 - Math.exp(-delta * 3.2)
    g.position.x += (tx - g.position.x) * k
    g.position.y += (ty - g.position.y) * k
    g.scale.setScalar(g.scale.x + (zoom - g.scale.x) * k)
  })

  return (
    <group position={SPHERE_AT}>
      <group ref={world}>
        <points geometry={geometry} material={material} frustumCulled={false} />
        <lineSegments geometry={lines} material={lineMaterial} />
        <group ref={marks} visible={false}>
          {EXPERIENCE.map((item, i) => {
            const active = i === node
            const project = item.group === 'Project experience'
            const tint = project ? C.blue : C.cyan
            return (
              <group key={item.id} position={NODES[i]}>
                <mesh>
                  <icosahedronGeometry args={[active ? 0.42 : 0.24, 3]} />
                  <meshBasicMaterial color={hdr(project ? '#7d93b5' : C.cyan, active ? 1.65 : 1.1)} toneMapped={false} />
                </mesh>
                <sprite scale={active ? [3.6, 3.6, 1] : [2, 2, 1]}>
                  <spriteMaterial map={glowTexture} color={tint} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
                </sprite>
                {(
                  <Html portal={labelLayer} position={[0, -0.75, 0]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
                    <span className={`node-label ${active ? 'is-active' : ''}`}>{item.title}</span>
                  </Html>
                )}
              </group>
            )
          })}
        </group>
      </group>
    </group>
  )
}
