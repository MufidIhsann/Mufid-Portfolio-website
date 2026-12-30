import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

export const C = {
  black: '#0c0d0f',
  graphite: '#15171a',
  steel: '#26292f',
  blue: '#4a6894',
  cyan: '#a3b9d6',
  ice: '#ececee',
}

/** Glow colour pushed above 1 so only lights bloom. */
export const hdr = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k)

export function random(seed: number) {
  let s = seed % 2147483647 || 1
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

export const materials = {
  gloss: new THREE.MeshStandardMaterial({ color: '#101113', metalness: 0.75, roughness: 0.2, envMapIntensity: 1.5 }),
  satin: new THREE.MeshStandardMaterial({ color: '#1a1c1f', metalness: 0.6, roughness: 0.42 }),
  steel: new THREE.MeshStandardMaterial({ color: '#303338', metalness: 0.85, roughness: 0.34 }),
  silver: new THREE.MeshStandardMaterial({ color: '#a7abb2', metalness: 1, roughness: 0.28 }),
  blue: new THREE.MeshStandardMaterial({ color: '#2c3849', metalness: 0.5, roughness: 0.35, emissive: '#111a28', emissiveIntensity: 0.4 }),
  glow: new THREE.MeshBasicMaterial({ color: hdr(C.cyan, 1.1), toneMapped: false }),
  glowBlue: new THREE.MeshBasicMaterial({ color: hdr(C.blue, 1.4), toneMapped: false }),
}

export type Item = { p: [number, number, number]; s?: [number, number, number]; r?: [number, number, number]; c?: THREE.Color }

/** Many copies of one geometry in a single draw call. */
export function Instances({ items, geometry, material }: { items: Item[]; geometry: THREE.BufferGeometry; material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current!
    const o = new THREE.Object3D()
    items.forEach((item, i) => {
      o.position.set(...item.p)
      o.scale.set(...(item.s ?? [1, 1, 1]))
      o.rotation.set(...(item.r ?? [0, 0, 0]))
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
      if (item.c) mesh.setColorAt(i, item.c)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} />
}

/** An octagonal slab, the silhouette every module on the board shares. */
export function useOctagon(width: number, depth: number, height: number, cut: number, bevel = 0.06) {
  return useMemo(() => {
    const w = width / 2
    const d = depth / 2
    const shape = new THREE.Shape()
    shape.moveTo(-w + cut, -d)
    shape.lineTo(w - cut, -d)
    shape.lineTo(w, -d + cut)
    shape.lineTo(w, d - cut)
    shape.lineTo(w - cut, d)
    shape.lineTo(-w + cut, d)
    shape.lineTo(-w, d - cut)
    shape.lineTo(-w, -d + cut)
    shape.closePath()
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
    })
    geo.rotateX(-Math.PI / 2)
    return geo
  }, [width, depth, height, cut, bevel])
}

export function Slab({ size, cut = 0.4, position, material = materials.gloss }: {
  size: [number, number, number]
  cut?: number
  position?: [number, number, number]
  material?: THREE.Material
}) {
  const geo = useOctagon(size[0], size[2], size[1], cut)
  return <mesh geometry={geo} material={material} position={position} />
}

export function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export const glowTexture = canvasTexture(128, 128, (g) => {
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.18, 'rgba(255,255,255,.75)')
  grad.addColorStop(0.45, 'rgba(255,255,255,.14)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
})

/** 3D labels live inside the fixed world layer. By default they would join the scrolling page. */
export const labelLayer = {
  get current() {
    return document.querySelector<HTMLElement>('.world')!
  },
}
