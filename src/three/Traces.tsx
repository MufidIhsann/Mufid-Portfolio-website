import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { C } from './kit'

export type Route = [number, number, number][]

const vertex = /* glsl */ `
  attribute float aDist;
  attribute float aSeed;
  varying float vDist;
  varying float vSeed;
  void main() {
    vDist = aDist;
    vSeed = aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uBase;
  varying float vDist;
  varying float vSeed;
  void main() {
    float travel = fract(vDist * 0.11 - uTime * (0.18 + vSeed * 0.22) + vSeed * 7.0);
    float pulse = smoothstep(0.72, 1.0, travel);
    gl_FragColor = vec4(uColor * (uBase + pulse * 3.2), uBase + pulse);
  }
`

/** Flat ribbons along polylines, with energy travelling down them. One draw call for all routes. */
export default function Traces({ routes, width = 0.07, color = C.cyan, base = 0.22 }: {
  routes: Route[]
  width?: number
  color?: string
  base?: number
}) {
  const geometry = useMemo(() => {
    const position: number[] = []
    const dist: number[] = []
    const seed: number[] = []
    routes.forEach((route, r) => {
      let travelled = 0
      const s = (r * 0.6180339) % 1
      for (let i = 0; i < route.length - 1; i++) {
        const a = new THREE.Vector3(...route[i])
        const b = new THREE.Vector3(...route[i + 1])
        const dir = b.clone().sub(a)
        const length = dir.length()
        dir.normalize()
        const side = new THREE.Vector3(-dir.z, 0, dir.x)
        if (side.lengthSq() < 1e-6) side.set(1, 0, 0)
        side.normalize().multiplyScalar(width / 2)
        const corners = [a.clone().add(side), a.clone().sub(side), b.clone().add(side), b.clone().sub(side)]
        const d = [travelled, travelled, travelled + length, travelled + length]
        for (const k of [0, 1, 2, 2, 1, 3]) {
          position.push(corners[k].x, corners[k].y, corners[k].z)
          dist.push(d[k])
          seed.push(s)
        }
        travelled += length
      }
    })
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    geo.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1))
    geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1))
    geo.computeBoundingSphere()
    return geo
  }, [routes, width])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uBase: { value: base } },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [color, base],
  )
  useFrame((_, delta) => {
    material.uniforms.uTime.value += delta
  })
  return <mesh geometry={geometry} material={material} />
}
