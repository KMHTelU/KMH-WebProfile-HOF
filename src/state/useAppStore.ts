import { create } from "zustand";

export type AppMode = "intro" | "explore" | "exhibition" | "inspect" | "archive";
export type Quality = "high" | "medium" | "low";

export interface CameraFocus {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export interface TeleportTarget {
  position: [number, number, number];
  /** Arah hadap (radian, rotasi Y). */
  yaw: number;
}

interface AppState {
  mode: AppMode;
  /** Mode sebelum masuk archive/inspect, untuk kembali dengan benar. */
  previousMode: AppMode;

  selectedPersonId: string | null;
  selectedAchievementId: string | null;

  /** Interaksi yang sedang bisa dipicu (prompt HUD). */
  activePrompt: string | null;
  activeInteractableId: string | null;

  currentZoneId: string | null;
  zoneTitle: string | null;

  cameraFocus: CameraFocus | null;
  teleportTarget: TeleportTarget | null;

  searchOpen: boolean;
  settingsOpen: boolean;
  futureOpen: boolean;
  /** Tahap narasi ruang masa depan (0–3), naik saat pengunjung mendekat. */
  futureStage: number;
  hintVisible: boolean;
  pointerLocked: boolean;
  isTouch: boolean;

  quality: Quality;
  audioEnabled: boolean;
  reducedMotion: boolean;

  // actions
  enterMuseum: () => void;
  openExhibition: (personId: string, focus?: CameraFocus) => void;
  closeExhibition: () => void;
  openInspect: (achievementId: string, focus?: CameraFocus) => void;
  closeInspect: () => void;
  openArchive: () => void;
  closeArchive: () => void;
  setPrompt: (id: string | null, label: string | null) => void;
  setZone: (id: string | null, title: string | null) => void;
  teleport: (target: TeleportTarget) => void;
  consumeTeleport: () => void;
  setSearchOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setFutureOpen: (open: boolean) => void;
  setFutureStage: (stage: number) => void;
  hideHint: () => void;
  setPointerLocked: (locked: boolean) => void;
  setQuality: (q: Quality) => void;
  setAudioEnabled: (on: boolean) => void;
  setReducedMotion: (on: boolean) => void;
}

function detectTouch(): boolean {
  return typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0);
}

function detectQuality(): Quality {
  if (typeof navigator === "undefined") return "medium";
  if (detectTouch()) return "low";
  const cores = navigator.hardwareConcurrency ?? 4;
  if (cores >= 8) return "high";
  if (cores >= 4) return "medium";
  return "low";
}

function detectReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

export const useAppStore = create<AppState>((set, get) => ({
  mode: "intro",
  previousMode: "explore",

  selectedPersonId: null,
  selectedAchievementId: null,

  activePrompt: null,
  activeInteractableId: null,

  currentZoneId: null,
  zoneTitle: null,

  cameraFocus: null,
  teleportTarget: null,

  searchOpen: false,
  settingsOpen: false,
  futureOpen: false,
  futureStage: 0,
  hintVisible: true,
  pointerLocked: false,
  isTouch: detectTouch(),

  quality: detectQuality(),
  audioEnabled: true,
  reducedMotion: detectReducedMotion(),

  enterMuseum: () => set({ mode: "explore" }),

  openExhibition: (personId, focus) =>
    set((s) => ({
      mode: "exhibition",
      previousMode: s.mode === "exhibition" ? s.previousMode : s.mode,
      selectedPersonId: personId,
      cameraFocus: focus ?? null,
      activePrompt: null,
      activeInteractableId: null,
    })),

  closeExhibition: () =>
    set((s) => ({
      mode: s.previousMode === "archive" ? "archive" : "explore",
      selectedPersonId: null,
      selectedAchievementId: null,
      cameraFocus: null,
    })),

  openInspect: (achievementId, focus) =>
    set((s) => ({
      mode: "inspect",
      previousMode: s.mode,
      selectedAchievementId: achievementId,
      cameraFocus: focus ?? s.cameraFocus,
      activePrompt: null,
      activeInteractableId: null,
    })),

  closeInspect: () =>
    set((s) => {
      // Kembali ke exhibition bila inspeksi dibuka dari sana.
      if (s.previousMode === "exhibition" && s.selectedPersonId) {
        return { mode: "exhibition", selectedAchievementId: null } as Partial<AppState>;
      }
      if (s.previousMode === "archive") {
        return { mode: "archive", selectedAchievementId: null } as Partial<AppState>;
      }
      return {
        mode: "explore",
        selectedAchievementId: null,
        cameraFocus: null,
      } as Partial<AppState>;
    }),

  openArchive: () =>
    set((s) => ({
      mode: "archive",
      previousMode: s.mode === "intro" ? "explore" : s.mode,
      searchOpen: false,
    })),

  closeArchive: () => set({ mode: "explore", selectedPersonId: null, cameraFocus: null }),

  setPrompt: (id, label) => {
    const s = get();
    if (s.activeInteractableId === id) return;
    set({ activeInteractableId: id, activePrompt: label });
  },

  setZone: (id, title) => {
    if (get().currentZoneId === id) return;
    set({ currentZoneId: id, zoneTitle: title });
  },

  teleport: (target) => set({ teleportTarget: target }),
  consumeTeleport: () => set({ teleportTarget: null }),

  setSearchOpen: (open) => set({ searchOpen: open }),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  setFutureOpen: (open) => set({ futureOpen: open }),
  setFutureStage: (stage) => {
    if (get().futureStage !== stage) set({ futureStage: stage });
  },
  hideHint: () => set({ hintVisible: false }),
  setPointerLocked: (locked) => set({ pointerLocked: locked }),
  setQuality: (q) => set({ quality: q }),
  setAudioEnabled: (on) => set({ audioEnabled: on }),
  setReducedMotion: (on) => set({ reducedMotion: on }),
}));
