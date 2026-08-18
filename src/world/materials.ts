import * as THREE from "three";

// Palet material bersama — "deep neutral base, warm gold accent, subtle ivory".
// Dibuat sekali dan dipakai lintas komponen untuk menghemat draw state.

export const GOLD = "#d4af37";
export const BRONZE = "#a9803e";
export const IVORY = "#e8ddc0";
export const STONE_DARK = "#17130e";
export const STONE_WALL = "#211b14";
export const WOOD_DARK = "#241a12";

export const floorMaterial = new THREE.MeshStandardMaterial({
  color: STONE_DARK,
  roughness: 0.32,
  metalness: 0.25,
});

export const wallMaterial = new THREE.MeshStandardMaterial({
  color: STONE_WALL,
  roughness: 0.85,
  metalness: 0.05,
});

export const ceilingMaterial = new THREE.MeshStandardMaterial({
  color: "#0d0a07",
  roughness: 0.95,
});

export const goldMaterial = new THREE.MeshStandardMaterial({
  color: GOLD,
  roughness: 0.28,
  metalness: 1,
});

export const bronzeMaterial = new THREE.MeshStandardMaterial({
  color: BRONZE,
  roughness: 0.4,
  metalness: 0.9,
});

export const pedestalMaterial = new THREE.MeshStandardMaterial({
  color: "#2a2118",
  roughness: 0.55,
  metalness: 0.15,
});

export const darkFrameMaterial = new THREE.MeshStandardMaterial({
  color: WOOD_DARK,
  roughness: 0.6,
  metalness: 0.2,
});

export const ivoryEmissiveMaterial = new THREE.MeshStandardMaterial({
  color: "#3a3222",
  emissive: new THREE.Color(IVORY),
  emissiveIntensity: 0.9,
  roughness: 0.6,
});

export const goldEmissiveMaterial = new THREE.MeshStandardMaterial({
  color: "#4a3a15",
  emissive: new THREE.Color(GOLD),
  emissiveIntensity: 1.2,
  roughness: 0.5,
});
