import { useMemo } from "react";
import * as THREE from "three";
import {
  ATRIUM,
  CORRIDOR,
  FUTURE,
  generationZones,
  ZONE_LENGTH,
} from "./layout";
import {
  bronzeMaterial,
  ceilingMaterial,
  floorMaterial,
  goldMaterial,
  wallMaterial,
} from "./materials";
import { makeOrnamentTexture, makeTextTexture } from "../utils/canvasTextures";
import { GOLD, IVORY } from "./materials";

const WALL_H = 7.5;

/** Dinding = box tipis. */
function Wall({
  position,
  size,
}: {
  position: [number, number, number];
  size: [number, number, number];
}) {
  return (
    <mesh position={position} material={wallMaterial} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
}

function Floor({
  center,
  size,
}: {
  center: [number, number];
  size: [number, number];
}) {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[center[0], 0, center[1]]}
      material={floorMaterial}
      receiveShadow
    >
      <planeGeometry args={size} />
    </mesh>
  );
}

function Ceiling({
  center,
  size,
  y = WALL_H,
}: {
  center: [number, number];
  size: [number, number];
  y?: number;
}) {
  return (
    <mesh
      rotation={[Math.PI / 2, 0, 0]}
      position={[center[0], y, center[1]]}
      material={ceilingMaterial}
    >
      <planeGeometry args={size} />
    </mesh>
  );
}

/**
 * Relief bertingkat ala meru (Sacred Modernism): siluet piramida berundak
 * yang menempel di dinding, disorot cahaya hangat dari bawah.
 */
function MeruRelief({
  position,
  rotationY = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}) {
  const tiers = [
    { w: 3.6, h: 0.85, y: 0.42 },
    { w: 2.9, h: 0.8, y: 1.22 },
    { w: 2.2, h: 0.75, y: 1.98 },
    { w: 1.5, h: 0.7, y: 2.68 },
    { w: 0.85, h: 0.65, y: 3.34 },
    { w: 0.4, h: 0.6, y: 3.95 },
  ];
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {tiers.map((t, i) => (
        <mesh key={i} position={[0, t.y, 0]}>
          <boxGeometry args={[t.w, t.h, 0.22]} />
          <meshStandardMaterial color="#241d14" roughness={0.55} metalness={0.25} />
        </mesh>
      ))}
      {/* Garis emas pemisah undakan */}
      {tiers.slice(0, -1).map((t, i) => (
        <mesh key={`g-${i}`} position={[0, t.y + t.h / 2, 0.02]} material={goldMaterial}>
          <boxGeometry args={[tiers[i + 1].w + 0.12, 0.045, 0.24]} />
        </mesh>
      ))}
      {/* Sorot hangat dari bawah (emissive, tanpa light nyata → hemat) */}
      <mesh position={[0, 0.05, 0.2]} rotation={[-Math.PI / 2.6, 0, 0]}>
        <planeGeometry args={[3.4, 1.4]} />
        <meshBasicMaterial color="#c98f3a" transparent opacity={0.16} />
      </mesh>
    </group>
  );
}

/** Pilaster cahaya emas vertikal — mencuci dinding dengan aksen hangat. */
function LightPilaster({
  position,
  height = 5.6,
}: {
  position: [number, number, number];
  height?: number;
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={[0.08, height, 0.08]} />
      <meshStandardMaterial
        color="#3d3626"
        emissive={new THREE.Color("#e8dcbc")}
        emissiveIntensity={1.35}
        roughness={0.4}
      />
    </mesh>
  );
}

/** Kolom-kolom atrium (instanced untuk menghemat draw call). */
function Columns() {
  // Kolom hanya di sudut atrium + mengapit pintu masuk: bentang tengah
  // dibiarkan kosong agar Legacy Wall & The Journey of KMH terlihat penuh.
  const positions = useMemo(() => {
    const list: [number, number][] = [
      [-12, 1.8],
      [12, 1.8],
      [-12, 20],
      [12, 20],
      [-6.5, 20],
      [6.5, 20],
    ];
    return list;
  }, []);

  const geometry = useMemo(() => new THREE.CylinderGeometry(0.42, 0.5, WALL_H, 14), []);
  const capGeometry = useMemo(() => new THREE.CylinderGeometry(0.62, 0.5, 0.28, 14), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({ color: "#2b2318", roughness: 0.5, metalness: 0.2 }),
    []
  );

  return (
    <group>
      {positions.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh geometry={geometry} material={material} position={[0, WALL_H / 2, 0]} castShadow />
          <mesh geometry={capGeometry} material={bronzeMaterial} position={[0, WALL_H - 0.6, 0]} />
          <mesh geometry={capGeometry} material={bronzeMaterial} position={[0, 0.35, 0]} rotation={[Math.PI, 0, 0]} />
        </group>
      ))}
    </group>
  );
}

/** Judul besar di atas gerbang koridor. */
function EntranceTitle() {
  const titleTexture = useMemo(
    () =>
      makeTextTexture({
        width: 1024,
        height: 256,
        lines: [
          { text: "KMH HALL OF FAME", size: 84, color: GOLD, letterSpacing: 14, weight: "700" },
          {
            text: "A living archive of people, generations, and contributions.",
            size: 30,
            color: IVORY,
            font: "sans",
            weight: "400",
            marginTop: 10,
          },
        ],
      }),
    []
  );
  const ornament = useMemo(() => {
    const t = makeOrnamentTexture(GOLD);
    t.repeat.set(4, 1);
    return t;
  }, []);

  return (
    <group position={[0, 0, ATRIUM.z0 + 0.12]}>
      <mesh position={[0, 5.4, 0]}>
        <planeGeometry args={[13, 3.2]} />
        <meshBasicMaterial map={titleTexture} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <planeGeometry args={[13, 0.8]} />
        <meshBasicMaterial map={ornament} transparent opacity={0.45} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Struktur arsitektur museum: atrium + koridor generasi + ruang masa depan.
 * Semua geometri prosedural (tanpa aset eksternal) demi performa & keandalan.
 */
export function Hall() {
  const corridorEndZ = CORRIDOR.z0;

  return (
    <group>
      {/* ── Lantai ── */}
      <Floor center={[0, (ATRIUM.z0 + ATRIUM.z1) / 2]} size={[28, ATRIUM.z1 - ATRIUM.z0 + 1]} />
      <Floor center={[0, (CORRIDOR.z0 + CORRIDOR.z1) / 2]} size={[11.4, CORRIDOR.z1 - CORRIDOR.z0]} />
      <Floor center={[0, (FUTURE.z0 + FUTURE.z1) / 2]} size={[24, FUTURE.z1 - FUTURE.z0 + 1]} />

      {/* ── Plafon ── */}
      <Ceiling center={[0, (ATRIUM.z0 + ATRIUM.z1) / 2]} size={[28, ATRIUM.z1 - ATRIUM.z0 + 1]} />
      <Ceiling center={[0, (CORRIDOR.z0 + CORRIDOR.z1) / 2]} size={[11.4, CORRIDOR.z1 - CORRIDOR.z0]} y={5.6} />
      <Ceiling center={[0, (FUTURE.z0 + FUTURE.z1) / 2]} size={[24, FUTURE.z1 - FUTURE.z0 + 1]} y={9} />

      {/* ── Dinding atrium ── */}
      <Wall position={[0, WALL_H / 2, ATRIUM.z1 + 0.3]} size={[28.6, WALL_H, 0.6]} />
      <Wall position={[-14, WALL_H / 2, (ATRIUM.z0 + ATRIUM.z1) / 2]} size={[0.6, WALL_H, ATRIUM.z1 - ATRIUM.z0 + 1.2]} />
      <Wall position={[14, WALL_H / 2, (ATRIUM.z0 + ATRIUM.z1) / 2]} size={[0.6, WALL_H, ATRIUM.z1 - ATRIUM.z0 + 1.2]} />
      {/* Dinding utara atrium, menyisakan gerbang koridor (lebar 11.4 di tengah) */}
      <Wall position={[-10.2, WALL_H / 2, ATRIUM.z0 - 0.3]} size={[8.2, WALL_H, 0.6]} />
      <Wall position={[10.2, WALL_H / 2, ATRIUM.z0 - 0.3]} size={[8.2, WALL_H, 0.6]} />
      {/* Balok di atas gerbang */}
      <Wall position={[0, WALL_H - 0.6, ATRIUM.z0 - 0.3]} size={[12.2, 1.2, 0.6]} />

      {/* ── Dinding koridor ── */}
      <Wall position={[-6, 2.8, (CORRIDOR.z0 + CORRIDOR.z1) / 2]} size={[0.6, 5.6, CORRIDOR.z1 - CORRIDOR.z0]} />
      <Wall position={[6, 2.8, (CORRIDOR.z0 + CORRIDOR.z1) / 2]} size={[0.6, 5.6, CORRIDOR.z1 - CORRIDOR.z0]} />

      {/* ── Dinding ruang masa depan ── */}
      <Wall position={[0, 4.5, FUTURE.z0 - 0.3]} size={[24.6, 9, 0.6]} />
      <Wall position={[-12, 4.5, (FUTURE.z0 + FUTURE.z1) / 2]} size={[0.6, 9, FUTURE.z1 - FUTURE.z0 + 1.2]} />
      <Wall position={[12, 4.5, (FUTURE.z0 + FUTURE.z1) / 2]} size={[0.6, 9, FUTURE.z1 - FUTURE.z0 + 1.2]} />
      {/* Dinding selatan ruang masa depan, menyisakan gerbang koridor */}
      <Wall position={[-9, 4.5, FUTURE.z1 + 0.3]} size={[6.6, 9, 0.6]} />
      <Wall position={[9, 4.5, FUTURE.z1 + 0.3]} size={[6.6, 9, 0.6]} />
      <Wall position={[0, 7.2, FUTURE.z1 + 0.3]} size={[12, 3.6, 0.6]} />

      {/* Penutup ujung koridor bertemu ruang masa depan */}
      <group />

      {/* ── Kolom & judul ── */}
      <Columns />
      <EntranceTitle />

      {/* ── Sacred Modernism: relief meru mengapit gerbang koridor ── */}
      <MeruRelief position={[-8.6, 0, ATRIUM.z0 + 0.35]} scale={1.15} />
      <MeruRelief position={[8.6, 0, ATRIUM.z0 + 0.35]} scale={1.15} />
      {/* Relief di dinding selatan mengapit pintu masuk */}
      <MeruRelief position={[-9.5, 0, ATRIUM.z1 - 0.35]} rotationY={Math.PI} scale={0.95} />
      <MeruRelief position={[9.5, 0, ATRIUM.z1 - 0.35]} rotationY={Math.PI} scale={0.95} />

      {/* Pilaster cahaya di dinding atrium — hanya di luar bentang plakat
          (plakat menempati z ≈ 4.5–17.5) agar tidak menembus konten dinding */}
      {[-13.6, 13.6].map((x) =>
        [2.2, 19.4].map((z) => (
          <LightPilaster key={`${x}-${z}`} position={[x, 3.4, z]} />
        ))
      )}
      {/* Pilaster cahaya menyusuri koridor (ritme cahaya antar zona) */}
      {generationZones.flatMap((zone) => [
        <LightPilaster
          key={`pl-l-${zone.generationId}`}
          position={[-5.62, 2.6, zone.centerZ + 3]}
          height={4.4}
        />,
        <LightPilaster
          key={`pl-r-${zone.generationId}`}
          position={[5.62, 2.6, zone.centerZ - 3]}
          height={4.4}
        />,
      ])}

      {/* ── Garis emas pemandu di lantai koridor (menuntun pengunjung) ── */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, (corridorEndZ + CORRIDOR.z1) / 2]}
      >
        <planeGeometry args={[0.14, CORRIDOR.z1 - CORRIDOR.z0]} />
        <meshStandardMaterial
          color="#3a2f14"
          emissive={new THREE.Color(GOLD)}
          emissiveIntensity={0.55}
          roughness={0.4}
        />
      </mesh>

      {/* Pembatas visual antarzona di lantai */}
      {generationZones.map((zone) => (
        <mesh
          key={zone.generationId}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.013, zone.entranceZ]}
        >
          <planeGeometry args={[10.8, 0.1]} />
          <meshStandardMaterial
            color="#2a2210"
            emissive={new THREE.Color(GOLD)}
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}

      {/* Gerbang penanda masuk zona terakhir → masa depan */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.013, CORRIDOR_END_MARKER(generationZones.length)]}
      >
        <planeGeometry args={[10.8, 0.1]} />
        <meshStandardMaterial
          color="#2a2a22"
          emissive={new THREE.Color(IVORY)}
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  );
}

function CORRIDOR_END_MARKER(zoneCount: number): number {
  return -4 - ZONE_LENGTH * zoneCount;
}
