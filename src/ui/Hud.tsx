import { useEffect } from "react";
import { useAppStore } from "../state/useAppStore";
import { DEMO_DISCLAIMER } from "../data/demoData";
import { isDemoData } from "../data/queries";

/**
 * HUD minimal: hint kontrol (hilang otomatis saat mulai bergerak), prompt
 * interaksi, judul zona saat berpindah, dan tombol kecil Archive/Search/⚙.
 */
export function Hud() {
  const mode = useAppStore((s) => s.mode);
  const hintVisible = useAppStore((s) => s.hintVisible);
  const activePrompt = useAppStore((s) => s.activePrompt);
  const zoneTitle = useAppStore((s) => s.zoneTitle);
  const currentZoneId = useAppStore((s) => s.currentZoneId);
  const pointerLocked = useAppStore((s) => s.pointerLocked);
  const isTouch = useAppStore((s) => s.isTouch);
  const openArchive = useAppStore((s) => s.openArchive);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);

  // Lepaskan pointer lock saat keluar dari mode explore. Dilepas dua kali
  // (langsung + setelah jeda singkat) karena permintaan lock yang sedang
  // berjalan bisa baru terkabul SETELAH overlay terbuka.
  useEffect(() => {
    if (mode === "explore") return;
    document.exitPointerLock?.();
    const t = setTimeout(() => document.exitPointerLock?.(), 200);
    return () => clearTimeout(t);
  }, [mode]);

  if (mode === "intro" || mode === "archive") return null;

  return (
    <>
      {/* Tombol kanan-atas */}
      {mode === "explore" && (
        <div className="hud-topbar">
          <button className="hud-btn" onClick={openArchive}>
            ARCHIVE
          </button>
          <button className="hud-btn" onClick={() => setSearchOpen(true)}>
            SEARCH
          </button>
          <button className="hud-btn" onClick={() => setSettingsOpen(true)} aria-label="Settings">
            ⚙
          </button>
        </div>
      )}

      {/* Hint kontrol pertama kali */}
      {mode === "explore" && hintVisible && (
        <div className="hud-hint">
          {isTouch
            ? "Joystick kiri: berjalan · geser kanan: melihat · ketuk tombol: berinteraksi"
            : "WASD to explore · Mouse to look · Click to interact · Space to jump"}
        </div>
      )}

      {/* Ajakan mengunci pointer (desktop, saat kursor lepas) */}
      {mode === "explore" && !isTouch && !pointerLocked && (
        <div className="hud-lock-hint">
          Klik untuk mengambil kendali — kursor menjadi crosshair
          <span className="lock-sub">Arahkan crosshair ke objek lalu klik / tekan E · ESC melepas kursor</span>
        </div>
      )}

      {/* Prompt interaksi (desktop; versi sentuh punya tombolnya sendiri) */}
      {mode === "explore" && !isTouch && activePrompt && (
        <div className="hud-prompt">
          {activePrompt}
          <span className="prompt-key">KLIK KIRI / E</span>
        </div>
      )}

      {/* Crosshair: membesar & menyala keemasan saat membidik objek interaktif */}
      {mode === "explore" && !isTouch && pointerLocked && (
        <div className={`hud-crosshair ${activePrompt ? "target" : ""}`} />
      )}

      {/* Judul zona */}
      {mode === "explore" && zoneTitle && (
        <div className="hud-zone" key={currentZoneId}>
          {zoneTitle}
        </div>
      )}

      {/* Badge hanya tampil selama museum masih memakai data demo */}
      {isDemoData && <div className="hud-demo">{DEMO_DISCLAIMER}</div>}
    </>
  );
}
