import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Achievement } from "../data/types";
import { registerInteractable } from "../systems/interactables";
import { useAppStore } from "../state/useAppStore";
import { bronzeMaterial, goldMaterial, pedestalMaterial, IVORY } from "./materials";
import { EYE_HEIGHT } from "./layout";
import { playInteract } from "../audio/audio";

interface Props {
  achievement: Achievement;
  position: [number, number, number];
}

/** Bentuk artefak menyesuaikan kategori prestasi. */
function ArtifactMesh({ category }: { category: Achievement["category"] }) {
  switch (category) {
    case "Competition":
    case "Sports":
      // Trofi
      return (
        <group>
          <mesh material={bronzeMaterial} position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 0.1, 16]} />
          </mesh>
          <mesh material={goldMaterial} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.045, 0.08, 0.22, 12]} />
          </mesh>
          <mesh material={goldMaterial} position={[0, 0.42, 0]}>
            <sphereGeometry args={[0.15, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.6]} />
          </mesh>
        </group>
      );
    case "Academic":
      // Buku
      return (
        <group rotation={[0, 0.4, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.34, 0.07, 0.26]} />
            <meshStandardMaterial color="#5a1f18" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <boxGeometry args={[0.3, 0.06, 0.23]} />
            <meshStandardMaterial color={IVORY} roughness={0.8} />
          </mesh>
        </group>
      );
    case "Technology":
      // Modul/chip dengan inti bercahaya
      return (
        <group>
          <mesh position={[0, 0.07, 0]}>
            <boxGeometry args={[0.3, 0.12, 0.3]} />
            <meshStandardMaterial color="#101418" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[0.14, 0.03, 0.14]} />
            <meshStandardMaterial
              color="#0a2a20"
              emissive={new THREE.Color("#3ad9a0")}
              emissiveIntensity={1.4}
            />
          </mesh>
        </group>
      );
    case "Arts & Culture":
      // Gulungan/lontar
      return (
        <group rotation={[0, 0, Math.PI / 2]} position={[0, 0.12, 0]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.055, 0.4, 12]} />
            <meshStandardMaterial color={IVORY} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.21, 0]} material={goldMaterial}>
            <cylinderGeometry args={[0.07, 0.07, 0.03, 12]} />
          </mesh>
          <mesh position={[0, -0.21, 0]} material={goldMaterial}>
            <cylinderGeometry args={[0.07, 0.07, 0.03, 12]} />
          </mesh>
        </group>
      );
    default:
      // Medali di penyangga
      return (
        <group>
          <mesh position={[0, 0.16, 0]} rotation={[0.25, 0, 0]} material={goldMaterial}>
            <cylinderGeometry args={[0.13, 0.13, 0.02, 24]} />
          </mesh>
          <mesh position={[0, 0.05, 0]} material={bronzeMaterial}>
            <boxGeometry args={[0.16, 0.1, 0.1]} />
          </mesh>
        </group>
      );
  }
}

/** Artefak fisik prestasi di atas pedestal kecil — [ CLICK TO INSPECT ]. */
export function ArtifactObject({ achievement, position }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useAppStore((s) => s.reducedMotion);
  const worldPos = useMemo(
    () => new THREE.Vector3(position[0], 1.2, position[2]),
    [position]
  );

  useEffect(() => {
    const standPoint: [number, number, number] = [
      position[0] + (position[0] > 0 ? -1.7 : 1.7),
      EYE_HEIGHT,
      position[2],
    ];
    return registerInteractable({
      id: `artifact-${achievement.id}`,
      label: "[ CLICK TO INSPECT ]",
      position: worldPos.clone(),
      radius: 3.2,
      onInteract: () => {
        playInteract("open");
        useAppStore.getState().openInspect(achievement.id, {
          position: standPoint,
          lookAt: [position[0], 1.15, position[2]],
        });
      },
    });
  }, [achievement, position, worldPos]);

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.4;
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.475, 0]} material={pedestalMaterial} castShadow>
        <cylinderGeometry args={[0.3, 0.36, 0.95, 12]} />
      </mesh>
      <mesh position={[0, 0.97, 0]} material={goldMaterial}>
        <cylinderGeometry args={[0.34, 0.3, 0.05, 12]} />
      </mesh>
      <group ref={groupRef} position={[0, 1.0, 0]}>
        <ArtifactMesh category={achievement.category} />
      </group>
    </group>
  );
}
