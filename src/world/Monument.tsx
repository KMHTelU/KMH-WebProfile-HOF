import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MONUMENT_POS } from "./layout";
import { goldEmissiveMaterial, goldMaterial, pedestalMaterial, GOLD, IVORY } from "./materials";
import { makeTextTexture } from "../utils/canvasTextures";
import { useAppStore } from "../state/useAppStore";

/**
 * Monumen sentral atrium: lingga/meru abstrak — cincin emas mengambang di atas
 * obelisk dengan inti bercahaya. Simbolik dan tenang, bukan replika religius.
 */
export function Monument() {
  const ringRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useAppStore((s) => s.reducedMotion);

  const plaqueTexture = useMemo(
    () =>
      makeTextTexture({
        width: 512,
        height: 256,
        lines: [
          { text: "K M H", size: 88, color: GOLD, letterSpacing: 16, weight: "700" },
          {
            text: "People build generations.",
            size: 26,
            color: IVORY,
            font: "sans",
            marginTop: 8,
          },
          { text: "Generations build legacies.", size: 26, color: IVORY, font: "sans" },
        ],
      }),
    []
  );

  useFrame((state, dt) => {
    if (reducedMotion) return;
    if (ringRef.current) ringRef.current.rotation.y += dt * 0.25;
    if (coreRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.2) * 0.12;
      (coreRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        1.6 * pulse;
    }
  });

  return (
    <group position={MONUMENT_POS}>
      {/* Undakan dasar bertingkat (siluet meru) */}
      <mesh position={[0, 0.15, 0]} material={pedestalMaterial} receiveShadow>
        <cylinderGeometry args={[2.6, 2.9, 0.3, 24]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={pedestalMaterial}>
        <cylinderGeometry args={[2.0, 2.3, 0.26, 24]} />
      </mesh>
      <mesh position={[0, 0.66, 0]} material={goldMaterial}>
        <cylinderGeometry args={[1.5, 1.75, 0.2, 24]} />
      </mesh>

      {/* Obelisk */}
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.6, 3.6, 6]} />
        <meshStandardMaterial color="#1d1710" roughness={0.35} metalness={0.4} />
      </mesh>

      {/* Inti bercahaya */}
      <mesh ref={coreRef} position={[0, 4.6, 0]} material={goldEmissiveMaterial.clone()}>
        <sphereGeometry args={[0.32, 20, 20]} />
      </mesh>

      {/* Cincin emas mengambang */}
      <mesh ref={ringRef} position={[0, 4.6, 0]} material={goldMaterial} castShadow>
        <torusGeometry args={[0.85, 0.055, 12, 48]} />
      </mesh>

      {/* Plakat identitas */}
      <mesh position={[0, 1.55, 2.65]} rotation={[-0.12, 0, 0]}>
        <planeGeometry args={[2.4, 1.2]} />
        <meshBasicMaterial map={plaqueTexture} transparent toneMapped={false} />
      </mesh>

      {/* Cahaya monumen */}
      <pointLight position={[0, 5.4, 0]} intensity={26} distance={16} color={GOLD} castShadow />
    </group>
  );
}
