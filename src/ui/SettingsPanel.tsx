import { useAppStore, type Quality } from "../state/useAppStore";
import { setAudioEnabled } from "../audio/audio";

/** Pengaturan aksesibilitas & performa: kualitas grafis, audio, reduced motion. */
export function SettingsPanel() {
  const open = useAppStore((s) => s.settingsOpen);
  const setOpen = useAppStore((s) => s.setSettingsOpen);
  const quality = useAppStore((s) => s.quality);
  const setQuality = useAppStore((s) => s.setQuality);
  const audioEnabled = useAppStore((s) => s.audioEnabled);
  const setAudio = useAppStore((s) => s.setAudioEnabled);
  const reducedMotion = useAppStore((s) => s.reducedMotion);
  const setReducedMotion = useAppStore((s) => s.setReducedMotion);

  if (!open) return null;

  const qualities: { id: Quality; label: string; hint: string }[] = [
    { id: "high", label: "Tinggi", hint: "Bayangan, bloom, partikel penuh" },
    { id: "medium", label: "Sedang", hint: "Bloom ringan, partikel dikurangi" },
    { id: "low", label: "Ringan", hint: "Tanpa post-processing & partikel" },
  ];

  return (
    <div className="overlay settings" onClick={() => setOpen(false)}>
      <div className="settings-card" onClick={(e) => e.stopPropagation()}>
        <h2>PENGATURAN</h2>

        <div className="setting-group">
          <span className="setting-label">Kualitas Grafis</span>
          <div className="setting-options">
            {qualities.map((q) => (
              <button
                key={q.id}
                className={`chip ${quality === q.id ? "active" : ""}`}
                title={q.hint}
                onClick={() => setQuality(q.id)}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-group">
          <span className="setting-label">Suara Ambient</span>
          <div className="setting-options">
            <button
              className={`chip ${audioEnabled ? "active" : ""}`}
              onClick={() => {
                setAudio(true);
                setAudioEnabled(true);
              }}
            >
              Nyala
            </button>
            <button
              className={`chip ${!audioEnabled ? "active" : ""}`}
              onClick={() => {
                setAudio(false);
                setAudioEnabled(false);
              }}
            >
              Mati
            </button>
          </div>
        </div>

        <div className="setting-group">
          <span className="setting-label">Kurangi Gerakan (reduced motion)</span>
          <div className="setting-options">
            <button
              className={`chip ${reducedMotion ? "active" : ""}`}
              onClick={() => setReducedMotion(true)}
            >
              Ya
            </button>
            <button
              className={`chip ${!reducedMotion ? "active" : ""}`}
              onClick={() => setReducedMotion(false)}
            >
              Tidak
            </button>
          </div>
        </div>

        <button className="btn-ghost" onClick={() => setOpen(false)}>
          TUTUP
        </button>
      </div>
    </div>
  );
}
