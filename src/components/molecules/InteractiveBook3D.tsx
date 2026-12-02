// src/components/molecules/InteractiveBook3D.tsx
'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, RoundedBox, Text } from '@react-three/drei';
import { RotateCw } from 'lucide-react';
import * as THREE from 'three';

interface BookMeshProps {
  title: string;
  author: string;
  coverTone: string;
  spineTone: string;
  spinTrigger: number;
}

const BookMesh: React.FC<BookMeshProps> = ({
  title,
  author,
  coverTone,
  spineTone,
  spinTrigger,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const spinTargetRef = useRef(0);
  const lastSpinRef = useRef(spinTrigger);

  if (spinTrigger !== lastSpinRef.current) {
    lastSpinRef.current = spinTrigger;
    spinTargetRef.current += Math.PI * 2;
  }

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (spinTargetRef.current > 0.01) {
      const step = Math.min(spinTargetRef.current, delta * 7);
      groupRef.current.rotation.y += step;
      spinTargetRef.current -= step;
    } else {
      const idle = Math.sin(state.clock.elapsedTime * 0.8) * 0.14;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        -0.35 + idle,
        delta * 3
      );
    }

    const targetScale = hovered ? 1.04 : 1;
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      delta * 8
    );
  });

  return (
    <group
      ref={groupRef}
      position={[0, 0.08, 0]}
      rotation={[0.08, -0.35, 0]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <RoundedBox args={[2.1, 2.85, 0.34]} radius={0.04} position={[0, 0, 0]}>
        <meshStandardMaterial color={coverTone} roughness={0.55} />
      </RoundedBox>

      <RoundedBox args={[0.14, 2.85, 0.36]} radius={0.03} position={[-1.02, 0, 0]}>
        <meshStandardMaterial color={spineTone} roughness={0.45} />
      </RoundedBox>

      <RoundedBox args={[1.92, 2.68, 0.24]} radius={0.02} position={[0.05, 0, 0]}>
        <meshStandardMaterial color="#fbf8f2" roughness={0.9} />
      </RoundedBox>

      <Text
        position={[0.05, 0.45, 0.18]}
        fontSize={0.2}
        maxWidth={1.65}
        lineHeight={1.25}
        textAlign="center"
        color="#1f1d1b"
      >
        {title}
      </Text>

      <Text
        position={[0.05, -0.55, 0.18]}
        fontSize={0.12}
        maxWidth={1.6}
        textAlign="center"
        color="#5c5349"
      >
        {author}
      </Text>
    </group>
  );
};

interface InteractiveBook3DProps {
  title: string;
  author: string;
  coverTone: string;
  spineTone: string;
}

export default function InteractiveBook3D({
  title,
  author,
  coverTone,
  spineTone,
}: InteractiveBook3DProps) {
  const [spinTrigger, setSpinTrigger] = useState(0);

  return (
    <div className="relative flex h-87.5 w-full flex-col justify-between overflow-hidden rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-4 shadow-xs sm:h-102.5">
      <div className="z-10 flex items-center justify-between px-2">
        <span className="rounded-full bg-[#f4ede0] px-3 py-1 text-[11px] font-semibold text-[#4a4238]">
          Vista 3D · Ejemplar
        </span>
        <button
          type="button"
          onClick={() => setSpinTrigger((n) => n + 1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd5c3] bg-[#fffdf9] px-3 py-1 text-[11px] font-semibold text-[#1f1d1b] hover:bg-[#f4ede0] cursor-pointer"
        >
          <RotateCw className="h-3 w-3 text-[#b4532a]" />
          Girar
        </button>
      </div>

      <div className="h-full w-full">
        <Canvas camera={{ position: [0, 0.2, 4.6], fov: 42 }} dpr={[1, 2]}>
          <ambientLight intensity={0.9} />
          <directionalLight position={[3, 5, 4]} intensity={1.1} />
          <BookMesh
            title={title}
            author={author}
            coverTone={coverTone}
            spineTone={spineTone}
            spinTrigger={spinTrigger}
          />
          <ContactShadows
            position={[0, -1.55, 0]}
            opacity={0.28}
            scale={5}
            blur={2.2}
            far={2.5}
          />
          <Environment preset="apartment" />
        </Canvas>
      </div>
    </div>
  );
}