'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere, Trail } from '@react-three/drei'
import * as THREE from 'three'
import { useSwarmStore } from '@/store/useSwarmStore'

export function SwarmDrones() {
  const drones = useSwarmStore((state) => state.drones)

  return (
    <>
      {drones.map((drone) => (
        <Drone key={drone.id} id={drone.id} />
      ))}
    </>
  )
}

function Drone({ id }: { id: string }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const drones = useSwarmStore((state) => state.drones)

  useFrame(() => {
    if (!meshRef.current) return
    const droneData = drones.find((d) => d.id === id)
    if (droneData) {
      // Smoothly interpolate position for 60fps feel even if websocket is 20fps
      meshRef.current.position.lerp(
        new THREE.Vector3(droneData.x, droneData.y, droneData.z),
        0.1
      )
    }
  })

  return (
    <Trail width={0.5} color={'#00f0ff'} length={4} decay={1} attenuation={(t) => t * t}>
      <Sphere ref={meshRef} args={[0.3, 16, 16]}>
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2} />
      </Sphere>
    </Trail>
  )
}
