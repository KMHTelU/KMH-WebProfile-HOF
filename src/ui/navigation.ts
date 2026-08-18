import { useAppStore } from "../state/useAppStore";
import {
  EYE_HEIGHT,
  exhibitOfPerson,
  FUTURE,
  yawTowards,
  zoneOfGeneration,
} from "../world/layout";
import { playInteract } from "../audio/audio";

// Helper navigasi dari Search/Archive langsung ke titik 3D yang relevan.

export function goToPerson(personId: string, openExhibition = false) {
  const exhibit = exhibitOfPerson(personId);
  const s = useAppStore.getState();
  if (!exhibit) return;

  playInteract("open");
  s.setSearchOpen(false);
  if (s.mode === "archive") s.closeArchive();

  s.teleport({
    position: exhibit.standPoint,
    yaw: yawTowards(exhibit.standPoint, exhibit.position),
  });

  if (openExhibition) {
    s.openExhibition(personId, {
      position: exhibit.standPoint,
      lookAt: [exhibit.position[0], 2.0, exhibit.position[2]],
    });
  } else if (s.mode !== "explore") {
    s.enterMuseum();
  }
}

export function goToGeneration(generationId: string) {
  const zone = zoneOfGeneration(generationId);
  const s = useAppStore.getState();
  if (!zone) return;

  playInteract("open");
  s.setSearchOpen(false);
  if (s.mode === "archive") s.closeArchive();
  if (s.mode !== "explore") s.enterMuseum();

  s.teleport({
    position: [0, EYE_HEIGHT, zone.entranceZ + 2.4],
    yaw: 0, // menghadap ke dalam zona (arah -z)
  });
}

export function goToFuture() {
  const s = useAppStore.getState();
  playInteract("open");
  s.setSearchOpen(false);
  if (s.mode === "archive") s.closeArchive();
  if (s.mode !== "explore") s.enterMuseum();
  s.teleport({ position: [0, EYE_HEIGHT, FUTURE.z1 - 1.5], yaw: 0 });
}

export function goToAtrium() {
  const s = useAppStore.getState();
  playInteract("open");
  s.setSearchOpen(false);
  if (s.mode === "archive") s.closeArchive();
  if (s.mode !== "explore") s.enterMuseum();
  s.teleport({ position: [0, EYE_HEIGHT, 16], yaw: 0 });
}
