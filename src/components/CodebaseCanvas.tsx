'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Grid, Environment } from '@react-three/drei'
import { SwarmDrones } from './SwarmDrone'
import { Suspense, useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useSwarmStore } from '@/store/useSwarmStore'

function CodebaseBuildings() {
  const buildings = useSwarmStore(state => state.buildings)
  const setSelectedBuilding = useSwarmStore(state => state.setSelectedBuilding)
  const meshRef = useRef<THREE.InstancedMesh>(null)

  const tempObject = useMemo(() => new THREE.Object3D(), [])
  const tempColor = useMemo(() => new THREE.Color(), [])

  useEffect(() => {
    if (!meshRef.current || buildings.length === 0) return

    buildings.forEach((b, i) => {
      // Set Position and Scale (Scale Y represents file size height)
      tempObject.position.set(b.x, b.y / 2, b.z)
      tempObject.scale.set(1, b.y, 1)
      tempObject.updateMatrix()
      meshRef.current!.setMatrixAt(i, tempObject.matrix)

      // Set Color based on extension
      let color = '#3b82f6' // default blue
      if (b.ext === '.go') color = '#00ADD8'
      else if (b.ext === '.ts' || b.ext === '.tsx') color = '#3178C6'
      else if (b.ext === '.md') color = '#ffffff'
      else if (b.ext === '.json') color = '#eab308'

      tempColor.set(color)
      meshRef.current!.setColorAt(i, tempColor)
    })

    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true
    }
  }, [buildings, tempObject, tempColor])

  if (buildings.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, buildings.length]}
      onClick={(e) => {
        e.stopPropagation()
        if (e.instanceId !== undefined && buildings[e.instanceId]) {
          setSelectedBuilding(buildings[e.instanceId])
        }
      }}
      onPointerMissed={() => setSelectedBuilding(null)}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial metalness={0.8} roughness={0.2} emissive="#112233" emissiveIntensity={0.5} />
    </instancedMesh>
  )
}

export default function CodebaseCanvas() {
  return (
    <div className="w-full h-full absolute inset-0 -z-10 bg-[#050510]">
      <Canvas camera={{ position: [20, 15, 20], fov: 50 }}>
        <color attach="background" args={['#050510']} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        
        <Suspense fallback={null}>
          <Environment preset="city" />
          <CodebaseBuildings />
          <SwarmDrones />
        </Suspense>

        <Grid 
          infiniteGrid 
          fadeDistance={100} 
          sectionColor="#2563eb" 
          cellColor="#1e3a8a" 
          position={[0, 0, 0]}
        />
        <OrbitControls makeDefault autoRotate autoRotateSpeed={0.3} maxPolarAngle={Math.PI / 2.1} />
      </Canvas>
    </div>
  )
}
