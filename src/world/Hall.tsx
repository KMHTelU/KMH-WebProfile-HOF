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
import { makeTextTexture } from "../utils/canvasTextures";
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

/**
 * Judul besar di atas gerbang koridor — berdiri sendiri, tanpa subtitle,
 * ornamen, maupun pilar di sekitarnya agar bersih dan tidak ramai.
 */
function EntranceTitle() {
  const titleTexture = useMemo(
    () =>
      makeTextTexture({
        width: 1024,
        height: 176,
        lines: [
          { text: "KMH HALL OF FAME", size: 88, color: GOLD, letterSpacing: 14, weight: "700" },
        ],
      }),
    []
  );

  return (
    <group position={[0, 0, ATRIUM.z0 + 0.12]}>
      <mesh position={[0, 5.5, 0]}>
        <planeGeometry args={[13, 2.25]} />
        <meshBasicMaterial map={titleTexture} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

// ── Jalur emas tur atrium ──
// Graf wayfinding ortogonal (semua segmen sejajar sumbu, pertemuan tegak
// lurus, TANPA sirkuit — berbentuk pohon). Dari spawn ada satu persimpangan
// utama: cabang barat menuju Legacy Wall (lalu berlanjut mengitari monumen ke
// gerbang koridor), cabang timur menuju The Journey of KMH (buntu), dan
// cabang tengah berhenti di plakat monumen (buntu).
type Point2 = [number, number];

const TOUR_SEGMENTS: [Point2, Point2][] = [
  // Batang dari spawn ke persimpangan utama
  [[0, 18.6], [0, 16]],
  // Cabang tengah: berhenti di plakat monumen (ujung buntu)
  [[0, 16], [0, 12.5]],
  // Cabang timur: The Journey of KMH (ujung buntu)
  [[0, 16], [10.3, 16]],
  [[10.3, 16], [10.3, 11]],
  // Cabang barat: Legacy Wall …
  [[0, 16], [-10.3, 16]],
  [[-10.3, 16], [-10.3, 11]],
  // … lalu berlanjut melewati sisi monumen menuju gerbang koridor
  [[-10.3, 11], [-10.3, 4]],
  [[-10.3, 4], [0, 4]],
  [[0, 4], [0, 0.4]], // menyambung ke garis emas koridor
];

const tourPathMaterial = new THREE.MeshStandardMaterial({
  color: "#3a2f14",
  emissive: new THREE.Color(GOLD),
  emissiveIntensity: 0.55,
  roughness: 0.4,
});

function GoldenTourPath() {
  const { segments, nodes } = useMemo(() => {
    const segments = TOUR_SEGMENTS.map(([[x1, z1], [x2, z2]]) => ({
      mid: [(x1 + x2) / 2, (z1 + z2) / 2] as Point2,
      length: Math.hypot(x2 - x1, z2 - z1),
      // Segmen selalu sejajar sumbu: horizontal (x) diputar 90°.
      horizontal: z1 === z2,
    }));
    // Simpul unik di tiap ujung/persimpangan
    const seen = new Set<string>();
    const nodes: Point2[] = [];
    for (const [a, b] of TOUR_SEGMENTS) {
      for (const p of [a, b]) {
        const key = `${p[0]},${p[1]}`;
        if (!seen.has(key)) {
          seen.add(key);
          nodes.push(p);
        }
      }
    }
    return { segments, nodes };
  }, []);

  return (
    <group>
      {segments.map((s, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, s.horizontal ? Math.PI / 2 : 0]}
          position={[s.mid[0], 0.012, s.mid[1]]}
          material={tourPathMaterial}
        >
          <planeGeometry args={[0.14, s.length]} />
        </mesh>
      ))}
      {/* Simpul di tiap persimpangan/ujung cabang */}
      {nodes.map(([x, z], i) => (
        <mesh
          key={`n-${i}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[x, 0.013, z]}
          material={tourPathMaterial}
        >
          <circleGeometry args={[0.16, 4]} />
        </mesh>
      ))}
    </group>
  );
}

// ── Lampu plafon ──
// Fixture yang terlihat bentuknya (bukan cahaya tanpa sumber): lampu sorot
// bundar tanam berbingkai perunggu di atrium & ruang masa depan, dan strip
// cahaya memanjang di plafon koridor. Semuanya emissive (tanpa light nyata).
function RecessedLamp({
  position,
  radius = 0.42,
}: {
  position: [number, number, number];
  radius?: number;
}) {
  return (
    <group position={position}>
      {/* Bingkai perunggu */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={bronzeMaterial}>
        <torusGeometry args={[radius, 0.045, 10, 28]} />
      </mesh>
      {/* Piringan cahaya */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
        <circleGeometry args={[radius - 0.06, 24]} />
        <meshStandardMaterial
          color="#3d3626"
          emissive={new THREE.Color("#f0e2bd")}
          emissiveIntensity={1.6}
          roughness={0.5}
        />
      </mesh>
    </group>
  );
}

function CeilingLamps() {
  const atriumLampY = WALL_H - 0.05;
  const futureCenterZ = (FUTURE.z0 + FUTURE.z1) / 2;

  return (
    <group>
      {/* Atrium: dua baris lampu tanam */}
      {[-7, 7].map((x) =>
        [4.5, 11, 17.5].map((z) => (
          <RecessedLamp key={`${x}-${z}`} position={[x, atriumLampY, z]} />
        ))
      )}

      {/* Koridor: strip cahaya menerus di tengah plafon (selaras garis lantai).
          Berhenti sebelum dinding utara agar tidak melintas di depan judul. */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 5.56, (CORRIDOR.z0 + 0.5 - 0.9) / 2]}
      >
        <planeGeometry args={[0.22, -0.9 - (CORRIDOR.z0 + 0.5)]} />
        <meshStandardMaterial
          color="#3d3626"
          emissive={new THREE.Color("#e8dcbc")}
          emissiveIntensity={1.1}
          roughness={0.5}
        />
      </mesh>
      {/* Trim perunggu tipis di kedua sisi strip */}
      {[-0.16, 0.16].map((dx) => (
        <mesh
          key={dx}
          rotation={[Math.PI / 2, 0, 0]}
          position={[dx, 5.57, (CORRIDOR.z0 + 0.5 - 0.9) / 2]}
          material={bronzeMaterial}
        >
          <planeGeometry args={[0.04, -0.9 - (CORRIDOR.z0 + 0.5)]} />
        </mesh>
      ))}

      {/* Ruang masa depan: satu cincin cahaya besar */}
      <group position={[0, 8.9, futureCenterZ]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={bronzeMaterial}>
          <torusGeometry args={[2.6, 0.07, 10, 48]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.6, 0.035, 8, 48]} />
          <meshStandardMaterial
            color="#3d3626"
            emissive={new THREE.Color("#f0e2bd")}
            emissiveIntensity={1.8}
            roughness={0.5}
          />
        </mesh>
      </group>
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
      {/* Lantai koridor bertemu tepat di tepi lantai atrium (z=-1) tanpa
          tumpang-tindih, supaya tidak ada z-fighting. */}
      <Floor center={[0, (CORRIDOR.z0 - 1) / 2]} size={[11.4, -1 - CORRIDOR.z0]} />
      <Floor center={[0, (FUTURE.z0 + FUTURE.z1) / 2]} size={[24, FUTURE.z1 - FUTURE.z0 + 1]} />

      {/* ── Plafon ── */}
      <Ceiling center={[0, (ATRIUM.z0 + ATRIUM.z1) / 2]} size={[28, ATRIUM.z1 - ATRIUM.z0 + 1]} />
      {/* Plafon koridor BERHENTI di dinding utara atrium (z=-0.55) — kalau
          menjorok ke atrium, bidangnya memotong judul KMH HALL OF FAME. */}
      <Ceiling
        center={[0, (CORRIDOR.z0 - 0.55) / 2]}
        size={[11.4, -0.55 - CORRIDOR.z0]}
        y={5.6}
      />
      <Ceiling center={[0, (FUTURE.z0 + FUTURE.z1) / 2]} size={[24, FUTURE.z1 - FUTURE.z0 + 1]} y={9} />

      {/* ── Dinding atrium ── */}
      <Wall position={[0, WALL_H / 2, ATRIUM.z1 + 0.3]} size={[28.6, WALL_H, 0.6]} />
      <Wall position={[-14, WALL_H / 2, (ATRIUM.z0 + ATRIUM.z1) / 2]} size={[0.6, WALL_H, ATRIUM.z1 - ATRIUM.z0 + 1.2]} />
      <Wall position={[14, WALL_H / 2, (ATRIUM.z0 + ATRIUM.z1) / 2]} size={[0.6, WALL_H, ATRIUM.z1 - ATRIUM.z0 + 1.2]} />
      {/* Dinding utara atrium, menyisakan gerbang koridor (lebar 11.4 di
          tengah). Tanpa balok lintel/gapura — judul KMH HALL OF FAME melayang
          bebas di atas bukaan agar tidak tertutup apa pun. */}
      <Wall position={[-10.2, WALL_H / 2, ATRIUM.z0 - 0.3]} size={[8.2, WALL_H, 0.6]} />
      <Wall position={[10.2, WALL_H / 2, ATRIUM.z0 - 0.3]} size={[8.2, WALL_H, 0.6]} />

      {/* ── Dinding koridor ──
          Berhenti rata di muka dalam dinding utara atrium (z=-0.5); kalau
          menjorok ke atrium, stub-nya menghalangi judul KMH HALL OF FAME. */}
      <Wall position={[-6, 2.8, (CORRIDOR.z0 - 0.5) / 2]} size={[0.6, 5.6, -0.5 - CORRIDOR.z0]} />
      <Wall position={[6, 2.8, (CORRIDOR.z0 - 0.5) / 2]} size={[0.6, 5.6, -0.5 - CORRIDOR.z0]} />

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

      {/* ── Judul (tanpa pilar penyangga — atrium dibiarkan lapang) ── */}
      <EntranceTitle />

      {/* ── Jalur emas tur atrium + lampu plafon ── */}
      <GoldenTourPath />
      <CeilingLamps />

      {/* ── Sacred Modernism: relief meru di dinding selatan (pintu masuk).
          Relief pengapit gerbang koridor dihapus agar tidak membentuk gapura
          yang menutupi judul. ── */}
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
