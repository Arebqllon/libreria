// src/components/molecules/OpenBook3D.tsx
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, RoundedBox, Text } from '@react-three/drei';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as THREE from 'three';

interface CurvedPage3DProps {
  leftText: string;
  rightText: string;
  leftPageNumber: number;
  rightPageNumber: number;
  coverTone: string;
  spineTone: string;
  flipDirection: 'next' | 'prev';
  flipSignal: number;
}

const CurvedBookAssembly: React.FC<CurvedPage3DProps> = ({
  leftText,
  rightText,
  leftPageNumber,
  rightPageNumber,
  coverTone,
  spineTone,
  flipDirection,
  flipSignal,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const pageMeshRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);
  const activeRef = useRef(false);
  const isInitialMount = useRef(true);

  const pageWidth = 1.98;
  const pageHeight = 2.74;

  const bendingGeometry = useMemo(() => {
    const geom = new THREE.PlaneGeometry(pageWidth, pageHeight, 28, 1);
    geom.translate(pageWidth / 2, 0, 0);
    return geom;
  }, []);

  const basePositions = useMemo(() => {
    const posAttr = bendingGeometry.attributes.position;
    return new Float32Array(posAttr.array);
  }, [bendingGeometry]);

  useEffect(() => {
    return () => {
      bendingGeometry.dispose();
    };
  }, [bendingGeometry]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    progressRef.current = 0;
    activeRef.current = true;
  }, [flipSignal]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.06;
    }

    if (!pageMeshRef.current) return;

    if (activeRef.current) {
      progressRef.current = Math.min(1, progressRef.current + delta * 1.65);
      const t = progressRef.current;
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const angle =
        flipDirection === 'next' ? -eased * Math.PI : -Math.PI + eased * Math.PI;
      pageMeshRef.current.rotation.y = angle;

      const posAttr = bendingGeometry.attributes.position as THREE.BufferAttribute;
      const archStrength = Math.sin(eased * Math.PI) * 0.28;

      for (let i = 0; i < posAttr.count; i++) {
        const x = basePositions[i * 3];
        const y = basePositions[i * 3 + 1];
        const normalizedX = x / pageWidth;
        const archZ = Math.sin(normalizedX * Math.PI) * archStrength;
        posAttr.setXYZ(i, x, y, archZ);
      }
      posAttr.needsUpdate = true;

      if (t >= 1) {
        activeRef.current = false;
        pageMeshRef.current.rotation.y = 0;
        const posReset = bendingGeometry.attributes.position as THREE.BufferAttribute;
        posReset.set(basePositions);
        posReset.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={groupRef} rotation={[0.42, 0, 0]} position={[0, -0.05, 0]}>
      <RoundedBox args={[4.42, 0.09, 2.98]} radius={0.02} position={[0, -0.09, 0]}>
        <meshStandardMaterial color={coverTone} roughness={0.65} />
      </RoundedBox>

      <RoundedBox args={[0.16, 0.15, 3.0]} radius={0.03} position={[0, -0.05, 0]}>
        <meshStandardMaterial color={spineTone} roughness={0.48} />
      </RoundedBox>

      <RoundedBox args={[2.0, 0.14, 2.78]} radius={0.02} position={[-1.04, 0.03, 0]}>
        <meshStandardMaterial color="#fbf8f2" roughness={0.92} />
      </RoundedBox>

      <RoundedBox args={[2.0, 0.14, 2.78]} radius={0.02} position={[1.04, 0.03, 0]}>
        <meshStandardMaterial color="#fffdf9" roughness={0.92} />
      </RoundedBox>

      <mesh
        ref={pageMeshRef}
        geometry={bendingGeometry}
        position={[0, 0.12, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshStandardMaterial
          color="#fffdf9"
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Text
        position={[-1.05, 0.11, -0.08]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.11}
        maxWidth={1.66}
        lineHeight={1.45}
        textAlign="left"
        color="#2a2520"
      >
        {leftText}
      </Text>
      <Text
        position={[-1.05, 0.11, 1.22]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.085}
        color="#7c7265"
      >
        {`— ${leftPageNumber} —`}
      </Text>

      <Text
        position={[1.05, 0.11, -0.08]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.11}
        maxWidth={1.66}
        lineHeight={1.45}
        textAlign="left"
        color="#2a2520"
      >
        {rightText}
      </Text>
      <Text
        position={[1.05, 0.11, 1.22]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.085}
        color="#7c7265"
      >
        {`— ${rightPageNumber} —`}
      </Text>
    </group>
  );
};

interface OpenBook3DProps {
  title: string;
  author: string;
  pages: string[];
  coverTone: string;
  spineTone: string;
}

export default function OpenBook3D({
  title,
  author,
  pages,
  coverTone,
  spineTone,
}: OpenBook3DProps) {
  const safePages =
    Array.isArray(pages) && pages.length >= 2
      ? pages
      : [
          'Primera página abierta de este ejemplar.',
          'Segunda página abierta con continuación del texto.',
        ];

  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev'>('next');
  const [flipSignal, setFlipSignal] = useState(0);

  const maxSpread = Math.max(0, Math.ceil(safePages.length / 2) - 1);
  const leftIdx = spreadIndex * 2;
  const rightIdx = leftIdx + 1;

  const leftText = safePages[leftIdx] ?? safePages[0];
  const rightText =
    safePages[rightIdx] ?? 'Fin de la muestra abierta de este libro.';

  const handlePrev = () => {
    setFlipDirection('prev');
    setSpreadIndex((prev) => Math.max(0, prev - 1));
    setFlipSignal((n) => n + 1);
  };

  const handleNext = () => {
    setFlipDirection('next');
    setSpreadIndex((prev) => (prev < maxSpread ? prev + 1 : 0));
    setFlipSignal((n) => n + 1);
  };

  return (
    <div className="flex flex-col justify-between rounded-3xl border border-[#e6dccb] bg-[#fffdf9] p-4 shadow-xs">
      <div className="flex items-center justify-between px-2 pb-1">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#b4532a]">
            Libro Abierto 3D · Curvatura Real
          </p>
          <p className="font-heading text-sm font-bold text-[#1f1d1b]">
            {title} · <span className="font-normal text-[#6e6457]">{author}</span>
          </p>
        </div>
        <span className="rounded-full bg-[#f4ede0] px-2.5 py-1 text-[11px] font-semibold text-[#4a4238]">
          Págs. {leftIdx + 1}–{rightIdx + 1}
        </span>
      </div>

      <div className="relative h-82.5 w-full sm:h-92.5">
        <Canvas camera={{ position: [0, 3.3, 4.0], fov: 44 }} dpr={[1, 2]}>
          <ambientLight intensity={0.95} />
          <directionalLight position={[4, 7, 4]} intensity={1.15} />
          <pointLight position={[-3, 3, -2]} intensity={0.4} color="#f5d9c4" />
          <CurvedBookAssembly
            leftText={leftText}
            rightText={rightText}
            leftPageNumber={leftIdx + 1}
            rightPageNumber={rightIdx + 1}
            coverTone={coverTone}
            spineTone={spineTone}
            flipDirection={flipDirection}
            flipSignal={flipSignal}
          />
          <ContactShadows
            position={[0, -0.35, 0]}
            opacity={0.25}
            scale={7}
            blur={2.4}
            far={3}
          />
          <Environment preset="apartment" />
        </Canvas>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-[#efe7d8] px-2 pt-3">
        <button
          type="button"
          onClick={handlePrev}
          disabled={spreadIndex === 0}
          className="inline-flex items-center gap-1 rounded-xl border border-[#dfd5c3] bg-[#fbf8f2] px-3 py-1.5 text-xs font-semibold text-[#1f1d1b] hover:bg-[#f4ede0] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          Página anterior
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#b4532a] px-3.5 py-1.5 text-xs font-semibold text-[#fffdf9] hover:bg-[#96411e] cursor-pointer"
        >
          <span>Pasar página 3D</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}