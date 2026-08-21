import { useAppStore } from "../state/useAppStore";
import { DEMO_DISCLAIMER } from "../data/demoData";
import { isDemoData } from "../data/queries";
import { startAmbient } from "../audio/audio";

/** Gerbang masuk: judul, narasi singkat, dan dua jalur (3D / Archive). */
export function IntroOverlay() {
  const mode = useAppStore((s) => s.mode);
  const isTouch = useAppStore((s) => s.isTouch);
  const enterMuseum = useAppStore((s) => s.enterMuseum);
  const openArchive = useAppStore((s) => s.openArchive);

  if (mode !== "intro") return null;

  return (
    <div className="overlay intro">
      <div className="intro-inner">
        <div className="intro-emblem" aria-hidden>
          <span>KMH</span>
        </div>
        <h1 className="intro-title">KMH HALL OF FAME</h1>
        <p className="intro-sub">
          “A living archive of people, generations, and contributions.”
        </p>
        <p className="intro-tag">People build generations. Generations build legacies.</p>

        <div className="intro-actions">
          <button
            className="btn-gold"
            onClick={() => {
              startAmbient();
              enterMuseum();
            }}
          >
            ENTER THE HALL
          </button>
          <button className="btn-ghost" onClick={openArchive}>
            ARCHIVE VIEW
          </button>
        </div>

        <p className="intro-controls">
          {isTouch
            ? "Joystick kiri untuk berjalan · geser kanan untuk melihat · ketuk untuk berinteraksi"
            : "WASD to explore · Mouse to look · Click to interact · Space to jump"}
        </p>

        {isDemoData && <p className="demo-badge">{DEMO_DISCLAIMER}</p>}
      </div>
    </div>
  );
}
