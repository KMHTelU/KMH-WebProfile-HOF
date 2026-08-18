import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAppStore } from "../state/useAppStore";

/** Debu/partikel mengambang halus di atrium & koridor (jumlah per kualitas). */
export function Particles() {
  const quality = useAppStore((s) => s.quality);
  const reducedMotion = useAppStore((s) => s.reducedMotion);
  const pointsRef = useRef<THREE.Points>(null);

  const count = quality === "high" ? 550 : quality === "medium" ? 260 : 0;

  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Sebar di atrium (60%) dan koridor (40%)
      const inAtrium = i < count * 0.6;
      positions[i * 3] = inAtrium ? (Math.random() - 0.5) * 26 : (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = Math.random() * 6 + 0.4;
      positions[i * 3 + 2] = inAtrium ? Math.random() * 21 : -Math.random() * 56 - 4;
      speeds[i] = 0.05 + Math.random() * 0.12;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current || reducedMotion || count === 0) return;
    const attr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const base = positions[i * 3 + 1];
      attr.array[i * 3 + 1] = base + Math.sin(t * speeds[i] * 4 + i) * 0.35;
    }
    attr.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <points ref={pointsRef} key={count}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#d4af37"
        size={0.02}
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
