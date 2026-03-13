'use client'
import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sphere, Box, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

interface FloatingSphereProps {
  position: [number, number, number]
  color: string
  speed: number
  distort: number
}

function FloatingSphere({ position, color, speed, distort }: FloatingSphereProps) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed) * 0.5
      ref.current.rotation.x = state.clock.elapsedTime * 0.3
      ref.current.rotation.z = state.clock.elapsedTime * 0.2
    }
  })
  return (
    <Sphere ref={ref} position={position} args={[1, 32, 32]}>
      <MeshDistortMaterial color={color} attach="material" distort={distort} speed={2} opacity={0.4} transparent />
    </Sphere>
  )
}

interface RotatingBoxProps {
  position: [number, number, number]
  color: string
  speed: number
}

function RotatingBox({ position, color, speed }: RotatingBoxProps) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * speed
      ref.current.rotation.y = state.clock.elapsedTime * speed * 0.7
      ref.current.position.y = position[1] + Math.cos(state.clock.elapsedTime * 0.5) * 0.3
    }
  })
  return (
    <Box ref={ref} position={position} args={[0.8, 0.8, 0.8]}>
      <meshStandardMaterial color={color} opacity={0.3} transparent wireframe />
    </Box>
  )
}

export default function ThreeBackground() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
      <Canvas camera={{ position: [0, 0, 10] }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <pointLight position={[-10, -10, -10]} color="#7C3AED" intensity={0.5} />
        <FloatingSphere position={[-6, 2, -3]} color="#7C3AED" speed={0.5} distort={0.4} />
        <FloatingSphere position={[6, -2, -3]} color="#3B82F6" speed={0.7} distort={0.3} />
        <FloatingSphere position={[0, 4, -5]} color="#EC4899" speed={0.4} distort={0.5} />
        <FloatingSphere position={[-4, -3, -2]} color="#8B5CF6" speed={0.6} distort={0.35} />
        <RotatingBox position={[5, 3, -4]} color="#7C3AED" speed={0.5} />
        <RotatingBox position={[-5, -1, -3]} color="#3B82F6" speed={0.4} />
        <RotatingBox position={[3, -4, -5]} color="#EC4899" speed={0.6} />
        <RotatingBox position={[-3, 4, -4]} color="#8B5CF6" speed={0.3} />
      </Canvas>
    </div>
  )
}
