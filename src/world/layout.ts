import { dataset } from "../data/queries";

// Denah museum (satuan meter):
//
//   z = +22 ........ pintu masuk / spawn
//   z =   0 ........ ujung atrium (monumen di z=+10)
//   z =  -4..-60 ... koridor sejarah (4 zona generasi)
//   z = -60..-84 ... THE NEXT GENERATION (masa depan)
//
// Atrium: Legacy Wall di dinding barat (x=-14), Organization Timeline di
// dinding timur (x=+14).

export const EYE_HEIGHT = 1.7;

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

// CORRIDOR dan FUTURE dimutasi oleh rebuildLayout() mengikuti jumlah generasi
// pada dataset (koridor memanjang/memendek secara dinamis).
export const ATRIUM: Rect = { x0: -13.4, x1: 13.4, z0: -0.5, z1: 21.4 };
export const CORRIDOR: Rect = { x0: -5.4, x1: 5.4, z0: -60, z1: 0.5 };
export const FUTURE: Rect = { x0: -11.4, x1: 11.4, z0: -83.4, z1: -59.0 };

export const WALK_RECTS: Rect[] = [ATRIUM, CORRIDOR, FUTURE];

/** Panjang ruang masa depan (konstan; posisinya bergeser mengikuti koridor). */
const FUTURE_LENGTH = 24.4;

// Kamera default Three.js menghadap -z, jadi yaw 0 = menghadap monumen.
export const SPAWN: { position: [number, number, number]; yaw: number } = {
  position: [0, EYE_HEIGHT, 19],
  yaw: 0,
};

/** Yaw agar kamera menghadap dari `from` ke `to` (forward kamera = -z). */
export function yawTowards(
  from: [number, number, number],
  to: [number, number, number]
): number {
  return Math.atan2(-(to[0] - from[0]), -(to[2] - from[2]));
}

export const MONUMENT_POS: [number, number, number] = [0, 0, 9];

// ── Zona generasi di koridor ──

export const ZONE_LENGTH = 14;
export const CORRIDOR_START_Z = -4;

export interface GenerationZoneLayout {
  generationId: string;
  index: number;
  /** Titik tengah zona (z). */
  centerZ: number;
  entranceZ: number;
}

export interface ExhibitLayout {
  personId: string;
  position: [number, number, number];
  /** Rotasi Y exhibit; menghadap ke tengah koridor. */
  rotationY: number;
  /** Titik berdiri kamera saat fokus ke exhibit. */
  standPoint: [number, number, number];
}

export const generationZones: GenerationZoneLayout[] = [];
export const exhibitLayouts: ExhibitLayout[] = [];

/**
 * Bangun ulang denah dari dataset aktif. Dipanggil sekali saat start (data
 * demo) dan sekali lagi setelah initHallData() bila arsip API terisi —
 * SEBELUM scene 3D dirender.
 */
export function rebuildLayout(): void {
  generationZones.length = 0;
  dataset.generations.forEach((g, index) => {
    generationZones.push({
      generationId: g.id,
      index,
      centerZ: CORRIDOR_START_Z - ZONE_LENGTH * index - ZONE_LENGTH / 2,
      entranceZ: CORRIDOR_START_Z - ZONE_LENGTH * index,
    });
  });

  // Koridor memanjang mengikuti jumlah generasi; ruang masa depan menempel
  // tepat di ujungnya.
  const corridorEndZ = CORRIDOR_START_Z - ZONE_LENGTH * Math.max(generationZones.length, 1);
  CORRIDOR.z0 = corridorEndZ;
  FUTURE.z1 = corridorEndZ + 1;
  FUTURE.z0 = FUTURE.z1 - FUTURE_LENGTH;

  // Exhibit orang ditempel bergantian kiri (x=-4.6) / kanan (x=+4.6) per zona.
  exhibitLayouts.length = 0;
  for (const zone of generationZones) {
    const people = dataset.people.filter((p) => p.generationId === zone.generationId);
    people.forEach((person, i) => {
      const left = i % 2 === 0;
      const slot = Math.floor(i / 2);
      const z = zone.centerZ + 3.5 - slot * 4.5;
      const x = left ? -4.6 : 4.6;
      exhibitLayouts.push({
        personId: person.id,
        position: [x, 0, z],
        rotationY: left ? Math.PI / 2 : -Math.PI / 2,
        standPoint: [left ? x + 2.6 : x - 2.6, EYE_HEIGHT, z],
      });
    });
  }
}

// Denah awal dari data demo (sinkron), agar modul lain aman diimpor.
rebuildLayout();

export const exhibitOfPerson = (personId: string) =>
  exhibitLayouts.find((e) => e.personId === personId);

export const zoneOfGeneration = (generationId: string) =>
  generationZones.find((z) => z.generationId === generationId);

/** Deteksi zona dari posisi pemain (untuk judul zona + pencahayaan ambient). */
export function zoneAt(z: number, x: number): { id: string; title: string } | null {
  if (z > -0.5 && Math.abs(x) < 14) return { id: "atrium", title: "" };
  if (z <= FUTURE.z1) return { id: "future", title: "THE NEXT GENERATION" };
  for (const zone of generationZones) {
    if (z <= zone.entranceZ && z > zone.entranceZ - ZONE_LENGTH) {
      const g = dataset.generations[zone.index];
      return { id: zone.generationId, title: g.name };
    }
  }
  return null;
}
