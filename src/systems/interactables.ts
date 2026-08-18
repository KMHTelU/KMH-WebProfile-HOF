import * as THREE from "three";

// Registry objek interaktif di dunia 3D. Komponen exhibit mendaftar lewat
// useEffect; sistem interaksi memilih kandidat terbaik berdasarkan jarak +
// arah pandang, lalu menampilkan prompt di HUD.

export interface Interactable {
  id: string;
  label: string;
  position: THREE.Vector3;
  radius: number;
  onInteract: () => void;
}

const registry = new Map<string, Interactable>();

export function registerInteractable(item: Interactable): () => void {
  registry.set(item.id, item);
  return () => {
    registry.delete(item.id);
  };
}

const toTarget = new THREE.Vector3();

export function findBestInteractable(
  cameraPosition: THREE.Vector3,
  cameraDirection: THREE.Vector3
): Interactable | null {
  let best: Interactable | null = null;
  let bestScore = -Infinity;

  for (const item of registry.values()) {
    const dist = cameraPosition.distanceTo(item.position);
    if (dist > item.radius) continue;
    toTarget.copy(item.position).sub(cameraPosition).normalize();
    const facing = toTarget.dot(cameraDirection);
    // Harus cukup terarah ke crosshair (~±32°); makin dekat, makin toleran
    // supaya objek besar tetap mudah dipicu dari jarak sangat dekat.
    const threshold = dist < 2 ? 0.55 : 0.85;
    if (facing < threshold) continue;
    const score = facing * 2 - dist / item.radius;
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

export function getInteractable(id: string): Interactable | undefined {
  return registry.get(id);
}
