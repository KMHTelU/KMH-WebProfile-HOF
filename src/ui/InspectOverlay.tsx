import { useEffect } from "react";
import { useAppStore } from "../state/useAppStore";
import { dataset, generationOfPerson, getPerson } from "../data/queries";
import { playInteract } from "../audio/audio";
import { goToPerson } from "./navigation";

const CATEGORY_ICONS: Record<string, string> = {
  Academic: "◈",
  Competition: "♛",
  Leadership: "⚑",
  "Community Service": "☸",
  "Arts & Culture": "✧",
  Technology: "⌬",
  Entrepreneurship: "◉",
  Sports: "➤",
  Other: "▣",
};

/** Inspeksi artefak: detail satu prestasi + konteks orang & generasinya. */
export function InspectOverlay() {
  const mode = useAppStore((s) => s.mode);
  const achievementId = useAppStore((s) => s.selectedAchievementId);
  const closeInspect = useAppStore((s) => s.closeInspect);
  const previousMode = useAppStore((s) => s.previousMode);

  const achievement = achievementId
    ? dataset.achievements.find((a) => a.id === achievementId)
    : null;
  const person = achievement ? getPerson(achievement.personId) : null;
  const generation = achievement ? generationOfPerson(achievement.personId) : null;

  useEffect(() => {
    if (mode !== "inspect") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        playInteract("close");
        closeInspect();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, closeInspect]);

  if (mode !== "inspect" || !achievement) return null;

  return (
    <div
      className="overlay inspect"
      onClick={() => {
        playInteract("close");
        closeInspect();
      }}
    >
      <div className="inspect-card" onClick={(e) => e.stopPropagation()}>
        <div className="inspect-visual" aria-hidden>
          <span className="inspect-icon" style={{ color: generation?.accent }}>
            {CATEGORY_ICONS[achievement.category] ?? "▣"}
          </span>
          <span className="inspect-year">{achievement.year}</span>
        </div>

        <div className="inspect-body">
          <p className="eyebrow" style={{ color: generation?.accent }}>
            {achievement.category.toUpperCase()}
          </p>
          <h2>{achievement.title}</h2>
          <p className="inspect-result">
            {achievement.result} · {achievement.organization}
          </p>
          <p className="inspect-desc">{achievement.description}</p>

          <div className="inspect-context">
            <div>
              <span className="ctx-label">PERSON</span>
              <span>{person?.name ?? "—"}</span>
            </div>
            <div>
              <span className="ctx-label">GENERATION</span>
              <span>{generation?.name ?? "—"}</span>
            </div>
          </div>

          <div className="inspect-actions">
            {/* Rantai Achievement → Person: tampil bila inspeksi dibuka dari
                artefak dunia / Legacy Wall (bukan dari panel exhibition). */}
            {previousMode !== "exhibition" && person && (
              <button
                className="btn-gold small"
                onClick={() => {
                  closeInspect();
                  goToPerson(person.id, true);
                }}
              >
                LIHAT PROFIL {person.name.toUpperCase()} →
              </button>
            )}
            <button
              className="btn-ghost small"
              onClick={() => {
                playInteract("close");
                closeInspect();
              }}
            >
              ← TUTUP INSPEKSI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
