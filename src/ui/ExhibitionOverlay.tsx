import { useEffect } from "react";
import { useAppStore } from "../state/useAppStore";
import {
  achievementsOfPerson,
  dataset,
  getGeneration,
  getPerson,
  peopleOfGeneration,
} from "../data/queries";
import { playInteract } from "../audio/audio";
import { goToFuture, goToGeneration, goToPerson } from "./navigation";

/**
 * Ruang pameran personal — overlay sinematik di sisi kanan layar sementara
 * kamera melakukan dolly ke exhibit. Hierarki: Profil → Prestasi →
 * Kontribusi → Legacy → (Kutipan bila ada).
 */
export function ExhibitionOverlay() {
  const mode = useAppStore((s) => s.mode);
  const personId = useAppStore((s) => s.selectedPersonId);
  const closeExhibition = useAppStore((s) => s.closeExhibition);
  const openInspect = useAppStore((s) => s.openInspect);

  const previousMode = useAppStore((s) => s.previousMode);

  const person = personId ? getPerson(personId) : null;
  const generation = person ? getGeneration(person.generationId) : null;
  const achievements = person ? achievementsOfPerson(person.id) : [];

  // Navigasi antar-orang dalam satu generasi (‹ ›) + jembatan ke era berikutnya.
  const siblings = person ? peopleOfGeneration(person.generationId) : [];
  const index = person ? siblings.findIndex((p) => p.id === person.id) : -1;
  const prevPerson = index > 0 ? siblings[index - 1] : null;
  const nextPerson = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;
  const genIndex = generation
    ? dataset.generations.findIndex((g) => g.id === generation.id)
    : -1;
  const nextGeneration =
    genIndex >= 0 && genIndex < dataset.generations.length - 1
      ? dataset.generations[genIndex + 1]
      : null;

  const switchPerson = (targetId: string) => {
    playInteract("hover");
    // Dari Archive, cukup ganti isi panel; dari dunia 3D, kamera ikut pindah
    // ke exhibit orang berikutnya agar navigasinya terasa spasial.
    if (previousMode === "archive") {
      useAppStore.getState().openExhibition(targetId);
    } else {
      goToPerson(targetId, true);
    }
  };

  useEffect(() => {
    if (mode !== "exhibition") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        playInteract("close");
        closeExhibition();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, closeExhibition]);

  if (mode !== "exhibition" || !person) return null;

  return (
    <div className="overlay exhibition">
      <aside className="exhibition-panel">
        <header className="exhibition-header">
          <div className="exh-crumb">
            <p className="eyebrow" style={{ color: generation?.accent }}>
              {generation?.name} · {index + 1}/{siblings.length}
            </p>
            <div className="exh-nav">
              <button
                disabled={!prevPerson}
                title={prevPerson?.name ?? ""}
                onClick={() => prevPerson && switchPerson(prevPerson.id)}
              >
                ‹
              </button>
              <button
                disabled={!nextPerson}
                title={nextPerson?.name ?? ""}
                onClick={() => nextPerson && switchPerson(nextPerson.id)}
              >
                ›
              </button>
            </div>
          </div>
          <h2>{person.name}</h2>
          <p className="role">{person.role}</p>
          <p className="fields">{person.fields.join("  ·  ")}</p>
        </header>

        <section>
          <h3>PROFILE</h3>
          <p>{person.biography}</p>
          <p className="muted">{person.studyProgram}</p>
        </section>

        <section>
          <h3>ACHIEVEMENTS</h3>
          <ul className="achievement-list">
            {achievements.map((a) => (
              <li key={a.id}>
                <button
                  onClick={() => {
                    playInteract("open");
                    openInspect(a.id);
                  }}
                >
                  <span className="ach-year">{a.year}</span>
                  <span className="ach-body">
                    <span className="ach-title">{a.title}</span>
                    <span className="ach-meta">
                      {a.category} · {a.organization} · {a.result}
                    </span>
                  </span>
                  <span className="ach-go">→</span>
                </button>
              </li>
            ))}
            {achievements.length === 0 && <li className="muted">Belum ada catatan.</li>}
          </ul>
        </section>

        <section>
          <h3>CONTRIBUTION TO KMH</h3>
          <p>{person.contributions}</p>
        </section>

        <section>
          <h3>LEGACY</h3>
          <p>{person.legacy}</p>
        </section>

        {person.quote && (
          <section className="quote">
            <p>“{person.quote}”</p>
          </section>
        )}

        {/* Jembatan kesinambungan: dari legacy seseorang menuju era berikutnya */}
        <section className="continuity">
          {nextGeneration ? (
            <button
              className="continuity-btn"
              onClick={() => {
                playInteract("open");
                closeExhibition();
                goToGeneration(nextGeneration.id);
              }}
            >
              <span className="cont-label">WARISANNYA DITERUSKAN OLEH</span>
              <span className="cont-target">{nextGeneration.name} →</span>
            </button>
          ) : (
            <button
              className="continuity-btn"
              onClick={() => {
                playInteract("open");
                closeExhibition();
                goToFuture();
              }}
            >
              <span className="cont-label">BAB BERIKUTNYA BELUM DITULIS</span>
              <span className="cont-target">THE NEXT GENERATION →</span>
            </button>
          )}
        </section>

        <footer>
          <button
            className="btn-ghost"
            onClick={() => {
              playInteract("close");
              closeExhibition();
            }}
          >
            ← KEMBALI KE MUSEUM
          </button>
        </footer>
      </aside>
    </div>
  );
}
