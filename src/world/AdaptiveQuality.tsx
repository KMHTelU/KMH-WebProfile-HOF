import { PerformanceMonitor } from "@react-three/drei";
import { useAppStore, type Quality } from "../state/useAppStore";

const ORDER: Quality[] = ["high", "medium", "low"];

/**
 * Menurunkan tier kualitas otomatis saat frame rate merosot — degradasi
 * anggun (bayangan/bloom/partikel berkurang) alih-alih pengalaman patah.
 * Hanya menurunkan, tidak pernah menaikkan sendiri; pengguna tetap bisa
 * mengubah manual lewat pengaturan.
 */
export function AdaptiveQuality() {
  const setQuality = useAppStore((s) => s.setQuality);

  return (
    <PerformanceMonitor
      // Anggap menurun bila rata-rata FPS jatuh di bawah ~40
      bounds={() => [40, 90]}
      flipflops={2}
      onDecline={() => {
        const current = useAppStore.getState().quality;
        const idx = ORDER.indexOf(current);
        if (idx < ORDER.length - 1) setQuality(ORDER[idx + 1]);
      }}
    />
  );
}
