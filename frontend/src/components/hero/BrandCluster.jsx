import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { PATHS } from '../../lib/logoPaths'

const LOOKS = [['#EAFF95', 0.55], ['#FF3800', 0.45], ['#3FB39B', 0.6], ['#14524A', 0.6]]
const rnd = (a) => (Math.random() - 0.5) * a

const createLogos = (count) => Array.from({ length: count }, (_, i) => {
  // Wide cluster on laptops, tall cluster on phones
  const [spreadX, spreadY] = count < 22 ? [300, 650] : [780, 430]
  const a = i * 2.4
  const r = Math.sqrt((i + 0.5) / count)
  return {
    position: [Math.cos(a) * r * spreadX + rnd(120), Math.sin(a) * r * spreadY + rnd(100), rnd(500)],
    rotation: [rnd(2), rnd(3), rnd(3)],
    scale: 0.65 + Math.random() * 0.45,
    look: LOOKS[i % 4],
  }
})

// Turns the flat logo paths into three thick, rounded pieces shared by every logo
function useParts(small) {
  return useMemo(() => PATHS.map((d) => {
    const { paths } = new SVGLoader().parse(`<svg><path d="${d}"/></svg>`)
    const geometry = new THREE.ExtrudeGeometry(paths[0].toShapes(), {
      depth: 60, bevelThickness: 14, bevelSize: 7,
      bevelSegments: small ? 3 : 6, curveSegments: small ? 10 : 24,
    })
    geometry.rotateX(Math.PI) // SVG y points down
    geometry.computeBoundingBox()
    const c = geometry.boundingBox.getCenter(new THREE.Vector3())
    geometry.center()
    return { geometry, home: new THREE.Vector3(c.x - 731, c.y + 575, 0) }
  }), [small])
}

// Records the cursor path, even when it passes behind the text panel
function usePointerPath() {
  const path = useRef({ from: null, to: null })
  useEffect(() => {
    let last = null
    const move = (e) => {
      const now = [e.clientX, e.clientY]
      path.current = { from: path.current.from ?? last ?? now, to: now }
      last = now
    }
    const end = () => { last = null }
    const down = (e) => { end(); move(e) }
    const events = [['pointermove', move], ['pointerdown', down], ['pointerup', end], ['pointercancel', end]]
    events.forEach(([name, fn]) => addEventListener(name, fn, { passive: true }))
    return () => events.forEach(([name, fn]) => removeEventListener(name, fn))
  }, [])
  // Hands over the latest stretch of movement once
  return useCallback(() => {
    const { from, to } = path.current
    path.current.from = null
    return from && [from, to]
  }, [])
}

const initPiece = (mesh) => {
  if (!mesh) return
  mesh.userData.v ??= new THREE.Vector3()
  mesh.userData.w ??= new THREE.Vector3()
}

function Cluster({ count, calm }) {
  const parts = useParts(count < 22)
  const takePath = usePointerPath()
  const groups = useRef([])
  const { camera, gl } = useThree()
  const [logos] = useState(() => createLogos(count))
  const tmp = useMemo(() => ({ wp: new THREE.Vector3(), q: new THREE.Quaternion(), dir: new THREE.Vector3() }), [])

  // Push every piece the cursor passed near, each one on its own
  const scatter = (from, to) => {
    const rect = gl.domElement.getBoundingClientRect()
    const ax = from[0] - rect.x
    const ay = from[1] - rect.y
    const dx = to[0] - from[0]
    const dy = to[1] - from[1]
    const len = dx * dx + dy * dy
    const radius = Math.max(55, rect.width * 0.05)

    groups.current.forEach((g) => g?.children.forEach((m) => {
      m.getWorldPosition(tmp.wp).project(camera)
      const sx = ((tmp.wp.x + 1) / 2) * rect.width
      const sy = ((1 - tmp.wp.y) / 2) * rect.height
      const t = len ? Math.max(0, Math.min(1, ((sx - ax) * dx + (sy - ay) * dy) / len)) : 0
      const ox = sx - ax - dx * t
      const oy = sy - ay - dy * t
      const d = Math.hypot(ox, oy) || 1
      if (d > radius) return
      g.getWorldQuaternion(tmp.q).invert()
      tmp.dir.set(ox / d, -oy / d, rnd(1.2)).applyQuaternion(tmp.q)
        .multiplyScalar(((1 - d / radius) * 9 + 2) / g.scale.x)
      m.userData.v.add(tmp.dir).clampLength(0, 24)
      m.userData.w.set(rnd(0.25), rnd(0.25), rnd(0.2))
    }))
  }

  useFrame(({ camera: cam, size }, dt) => {
    const k = Math.min(dt * 60, 3)
    // Pull the camera back on narrow screens
    cam.position.z = Math.min(2100, Math.max(1300, 900 / (size.width / size.height)))
    const path = takePath()
    if (path) scatter(...path)
    groups.current.forEach((g) => {
      if (!g) return
      if (!calm) g.rotation.y += 0.002 * k
      g.children.forEach((m, j) => {
        const { v, w } = m.userData
        v.addScaledVector(tmp.dir.copy(parts[j].home).sub(m.position), 0.025 * k).multiplyScalar(0.93 ** k)
        m.position.addScaledVector(v, k)
        for (const axis of ['x', 'y', 'z']) {
          const back = Math.atan2(Math.sin(m.rotation[axis]), Math.cos(m.rotation[axis]))
          w[axis] = (w[axis] - back * 0.012 * k) * 0.94 ** k
          m.rotation[axis] += w[axis] * k
        }
      })
    })
  })

  return logos.map((l, i) => (
    <group key={i} ref={(g) => { groups.current[i] = g }} position={l.position} rotation={l.rotation} scale={l.scale}>
      {parts.map((p, j) => (
        <mesh key={j} ref={initPiece} geometry={p.geometry} position={p.home}>
          <meshPhysicalMaterial color={l.look[0]} metalness={l.look[1]} roughness={0.07} clearcoat={1} clearcoatRoughness={0.03} envMapIntensity={1.6} />
        </mesh>
      ))}
    </group>
  ))
}

export default function BrandCluster({ active = true }) {
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const count = window.innerWidth < 700 ? 11 : 22

  return (
    <div className="absolute inset-0 touch-pan-y" aria-hidden="true">
      <Canvas dpr={[1, count < 22 ? 1.5 : 1.75]} gl={{ toneMappingExposure: 1.25 }} frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 0, 1500], fov: 35, near: 1, far: 6000 }}>
        <directionalLight position={[-1, 1, 2]} intensity={1} />
        <Environment resolution={256}>
          <color attach="background" args={['#4d6f68']} />
          <Lightformer position={[-5, 2, 4]} scale={[1, 8, 1]} intensity={4} />
          <Lightformer position={[0, 6, 2]} scale={[8, 1, 1]} intensity={3} />
          <Lightformer position={[6, -1, 3]} scale={[1, 6, 1]} color="#EAFF95" intensity={2} />
        </Environment>
        <Cluster count={count} calm={calm} />
      </Canvas>
    </div>
  )
}
