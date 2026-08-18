import { useAppStore } from "../state/useAppStore";

/**
 * Narasi bertahap ruang THE NEXT GENERATION: kalimat muncul satu per satu
 * saat pengunjung berjalan mendekati pedestal pusat — emotional arc penutup.
 */
export function FutureNarrative() {
  const mode = useAppStore((s) => s.mode);
  const stage = useAppStore((s) => s.futureStage);

  if (mode !== "explore" || stage === 0) return null;

  return (
    <div className="future-narrative" aria-live="polite">
      <p className={`fn-line ${stage >= 1 ? "show" : ""}`}>
        “The next chapter has not been written yet.”
      </p>
      <p className={`fn-line fn-ask ${stage >= 2 ? "show" : ""}`}>
        Will you be part of it?
      </p>
    </div>
  );
}
