import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FUTURE } from "./layout";
import { registerInteractable } from "../systems/interactables";
import { useAppStore } from "../state/useAppStore";
import { makeTextTexture } from "../utils/canvasTextures";
import {
  darkFrameMaterial,
  goldMaterial,
  ivoryEmissiveMaterial,
  pedestalMaterial,
  GOLD,
  IVORY,
} from "./materials";
import { playInteract } from "../audio/audio";

// Titik tengah ruang dihitung saat render (posisi FUTURE bergeser dinamis
// mengikuti panjang koridor / jumlah generasi dari dataset).
const centerOfFuture = () => (FUTURE.z0 + FUTURE.z1) / 2;

/** Bingkai kosong menyala lembut — sejarah yang belum ditulis. */
function EmptyFrame({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh material={darkFrameMaterial}>
        <boxGeometry args={[1.75, 2.25, 0.14]} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[1.45, 1.95]} />
        <meshStandardMaterial
          color="#0d0c0a"
          emissive={new THREE.Color(IVORY)}
          emissiveIntensity={0.14}
          roughness={0.9}
        />
      </mesh>
    </group>
  );
}

/**
 * THE NEXT GENERATION — ruang terakhir museum. Terang, lapang, dan kosong:
 * pedestal tanpa penghuni dan bingkai tanpa potret. Akhir yang emosional
 * sekaligus ajakan.
 */
export function FutureZone() {
  const CENTER_Z = centerOfFuture();
  const titleTexture = useMemo(
    () =>
      makeTextTexture({
        width: 1400,
        height: 300,
        lines: [
          { text: "THE NEXT GENERATION", size: 96, color: IVORY, letterSpacing: 18, weight: "700" },
          {
            text: "“The next chapter has not been written yet.”",
            size: 36,
            color: GOLD,
            marginTop: 14,
          },
        ],
      }),
    []
  );

  const ctaTexture = useMemo(
    () =>
      makeTextTexture({
        width: 640,
        height: 220,
        background: "rgba(16,13,9,0.92)",
        border: "rgba(232,221,192,0.35)",
        lines: [
          { text: "BECOME PART OF THE LEGACY", size: 40, color: GOLD, letterSpacing: 4, weight: "700" },
          { text: "[ ENTER THE FUTURE ]", size: 24, color: "#9c9078", font: "mono", marginTop: 10 },
        ],
      }),
    []
  );

  // CTA interaktif di tengah ruangan
  useEffect(() => {
    return registerInteractable({
      id: "future-cta",
      label: "[ ENTER THE FUTURE ]",
      position: new THREE.Vector3(0, 1.4, CENTER_Z),
      radius: 5,
      onInteract: () => {
        playInteract("open");
        useAppStore.getState().setFutureOpen(true);
      },
    });
  }, [CENTER_Z]);

  // Narasi bertahap: semakin dekat ke pedestal pusat, semakin banyak kalimat
  // yang terungkap (dirender oleh FutureNarrative di lapisan DOM).
  useFrame(({ camera }) => {
    const s = useAppStore.getState();
    if (s.mode !== "explore" || s.currentZoneId !== "future") {
      s.setFutureStage(0);
      return;
    }
    const d = Math.hypot(camera.position.x, camera.position.z - CENTER_Z);
    s.setFutureStage(d < 4.5 ? 3 : d < 8.5 ? 2 : 1);
  });

  const pedestals: [number, number][] = [
    [-7, CENTER_Z + 5],
    [-3.6, CENTER_Z + 6.5],
    [3.6, CENTER_Z + 6.5],
    [7, CENTER_Z + 5],
    [-5.5, CENTER_Z - 5.5],
    [5.5, CENTER_Z - 5.5],
  ];

  return (
    <group>
      {/* Judul besar di dinding utara */}
      <mesh position={[0, 5.6, FUTURE.z0 + 0.15]}>
        <planeGeometry args={[18, 3.8]} />
        <meshBasicMaterial map={titleTexture} transparent toneMapped={false} />
      </mesh>

      {/* Bingkai-bingkai kosong */}
      {[-8.5, -5.1, 5.1, 8.5].map((x) => (
        <EmptyFrame key={x} position={[x, 2.6, FUTURE.z0 + 0.5]} />
      ))}
      <EmptyFrame position={[-11.6, 2.6, CENTER_Z]} />
      <EmptyFrame position={[11.6, 2.6, CENTER_Z]} />

      {/* Pedestal kosong */}
      {pedestals.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.55, 0]} material={pedestalMaterial}>
            <boxGeometry args={[0.9, 1.1, 0.9]} />
          </mesh>
          <mesh position={[0, 1.13, 0]} material={ivoryEmissiveMaterial}>
            <boxGeometry args={[0.95, 0.05, 0.95]} />
          </mesh>
        </group>
      ))}

      {/* Panel CTA sentral */}
      <group position={[0, 0, CENTER_Z]}>
        <mesh position={[0, 0.5, 0]} material={pedestalMaterial}>
          <cylinderGeometry args={[0.7, 0.85, 1, 20]} />
        </mesh>
        <mesh position={[0, 1.03, 0]} material={goldMaterial}>
          <cylinderGeometry args={[0.75, 0.7, 0.06, 20]} />
        </mesh>
        <mesh position={[0, 1.85, 0]} rotation={[-0.15, 0, 0]}>
          <planeGeometry args={[2.6, 0.9]} />
          <meshBasicMaterial map={ctaTexture} transparent toneMapped={false} />
        </mesh>
      </group>

      {/* Pencahayaan masa depan: lebih terang & ivory (kontras dgn koridor) */}
      <pointLight position={[0, 7.5, CENTER_Z]} intensity={40} distance={26} color={IVORY} />
      <pointLight position={[0, 4, FUTURE.z0 + 2]} intensity={14} distance={14} color={GOLD} />
    </group>
  );
}
