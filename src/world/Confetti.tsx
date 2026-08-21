import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useAppStore } from "../state/useAppStore";
import { playInteract } from "../audio/audio";

// Klik kanan = confetti apresiasi. Pool instanced tetap (tanpa alokasi per
// frame) supaya murah: 160 lembar kertas maksimum, dipakai bergilir.

const COUNT = 160;
const PER_BURST = 60;
const COLORS = [
  "#d4af37",
  "#eee4cb",
  "#e25822",
  "#3ad9a0",
  "#5aa9e6",
  "#c94f7c",
  "#f0c040",
];

export function Confetti() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const tmpForward = useMemo(() => new THREE.Vector3(), []);
  const cursor = useRef(0);

  const data = useMemo(
    () => ({
      position: new Float32Array(COUNT * 3),
      velocity: new Float32Array(COUNT * 3),
      rotation: new Float32Array(COUNT * 3),
      angularVelocity: new Float32Array(COUNT * 3),
      life: new Float32Array(COUNT), // <=0 berarti tidak aktif
    }),
    []
  );

  useEffect(() => {
    const burst = () => {
      const mesh = meshRef.current;
      if (!mesh) return;

      camera.getWorldDirection(tmpForward);
      const ox = camera.position.x + tmpForward.x * 2.2;
      const oy = camera.position.y + 0.4;
      const oz = camera.position.z + tmpForward.z * 2.2;

      for (let n = 0; n < PER_BURST; n++) {
        const i = cursor.current;
        cursor.current = (cursor.current + 1) % COUNT;

        data.position[i * 3] = ox + (Math.random() - 0.5) * 0.5;
        data.position[i * 3 + 1] = oy + Math.random() * 0.4;
        data.position[i * 3 + 2] = oz + (Math.random() - 0.5) * 0.5;

        data.velocity[i * 3] = (Math.random() - 0.5) * 3.4;
        data.velocity[i * 3 + 1] = 2.4 + Math.random() * 3.2;
        data.velocity[i * 3 + 2] = (Math.random() - 0.5) * 3.4;

        data.rotation[i * 3] = Math.random() * Math.PI;
        data.rotation[i * 3 + 1] = Math.random() * Math.PI;
        data.rotation[i * 3 + 2] = Math.random() * Math.PI;
        data.angularVelocity[i * 3] = (Math.random() - 0.5) * 12;
        data.angularVelocity[i * 3 + 1] = (Math.random() - 0.5) * 12;
        data.angularVelocity[i * 3 + 2] = (Math.random() - 0.5) * 12;

        data.life[i] = 1.8 + Math.random() * 1.1;

        tmpColor.set(COLORS[Math.floor(Math.random() * COLORS.length)]);
        mesh.setColorAt(i, tmpColor);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      playInteract("hover");
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 2) return;
      if (useAppStore.getState().mode !== "explore") return;
      burst();
    };
    // Cegah menu klik-kanan hanya saat menjelajah; overlay tetap normal.
    const onContextMenu = (e: MouseEvent) => {
      if (useAppStore.getState().mode === "explore") e.preventDefault();
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("contextmenu", onContextMenu);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("contextmenu", onContextMenu);
    };
  }, [camera, data, dummy, tmpColor, tmpForward]);

  useFrame((_, rawDt) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = Math.min(rawDt, 0.05);

    for (let i = 0; i < COUNT; i++) {
      if (data.life[i] <= 0) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0);
      } else {
        data.life[i] -= dt;
        // Gravitasi lembut khas kertas + hambatan udara
        data.velocity[i * 3 + 1] -= 6.2 * dt;
        data.velocity[i * 3] *= 1 - 0.7 * dt;
        data.velocity[i * 3 + 2] *= 1 - 0.7 * dt;

        data.position[i * 3] += data.velocity[i * 3] * dt;
        data.position[i * 3 + 1] += data.velocity[i * 3 + 1] * dt;
        data.position[i * 3 + 2] += data.velocity[i * 3 + 2] * dt;

        // Pantulan kecil di lantai
        if (data.position[i * 3 + 1] < 0.03) {
          data.position[i * 3 + 1] = 0.03;
          data.velocity[i * 3 + 1] *= -0.25;
        }

        data.rotation[i * 3] += data.angularVelocity[i * 3] * dt;
        data.rotation[i * 3 + 1] += data.angularVelocity[i * 3 + 1] * dt;
        data.rotation[i * 3 + 2] += data.angularVelocity[i * 3 + 2] * dt;

        dummy.position.set(
          data.position[i * 3],
          data.position[i * 3 + 1],
          data.position[i * 3 + 2]
        );
        dummy.rotation.set(
          data.rotation[i * 3],
          data.rotation[i * 3 + 1],
          data.rotation[i * 3 + 2]
        );
        // Memudar dengan mengecil di 40% umur terakhir
        dummy.scale.setScalar(Math.min(1, data.life[i] / 0.7));
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <planeGeometry args={[0.07, 0.11]} />
      <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}
