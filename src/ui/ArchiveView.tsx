import { useMemo, useState } from "react";
import { useAppStore } from "../state/useAppStore";
import {
  achievementsOfPerson,
  allCategories,
  allYears,
  dataset,
  isDemoData,
  peopleOfGeneration,
} from "../data/queries";
import type { AchievementCategory } from "../data/types";
import { DEMO_DISCLAIMER } from "../data/demoData";
import { goToFuture, goToGeneration, goToPerson } from "./navigation";
import { playInteract } from "../audio/audio";

/**
 * ARCHIVE — mode 2D konvensional (aksesibilitas + kecepatan). Seluruh
 * informasi museum dapat dibaca tanpa 3D, dengan pintu langsung menuju
 * pameran 3D yang relevan.
 */
export function ArchiveView() {
  const mode = useAppStore((s) => s.mode);
  const closeArchive = useAppStore((s) => s.closeArchive);
  const openExhibition = useAppStore((s) => s.openExhibition);

  const [genFilter, setGenFilter] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<AchievementCategory | null>(null);
  const [yearFilter, setYearFilter] = useState<number | null>(null);

  const years = useMemo(() => allYears(), []);

  const generations = useMemo(
    () =>
      dataset.generations.filter((g) => (genFilter ? g.id === genFilter : true)),
    [genFilter]
  );

  if (mode !== "archive") return null;

  const matchesFilter = (personId: string) => {
    const achievements = achievementsOfPerson(personId);
    if (!catFilter && !yearFilter) return true;
    return achievements.some(
      (a) =>
        (!catFilter || a.category === catFilter) && (!yearFilter || a.year === yearFilter)
    );
  };

  return (
    <div className="overlay archive">
      <div className="archive-inner">
        <header className="archive-header">
          <div>
            <p className="eyebrow">KMH HALL OF FAME</p>
            <h1>ARCHIVE</h1>
            {isDemoData && <p className="muted">{DEMO_DISCLAIMER}</p>}
          </div>
          <button
            className="btn-gold"
            onClick={() => {
              playInteract("open");
              closeArchive();
            }}
          >
            ENTER 3D MUSEUM
          </button>
        </header>

        {/* ── Filter ── */}
        <div className="archive-filters">
          <div className="filter-row">
            <span className="filter-label">GENERATION</span>
            <button
              className={`chip ${genFilter === null ? "active" : ""}`}
              onClick={() => setGenFilter(null)}
            >
              Semua
            </button>
            {dataset.generations.map((g) => (
              <button
                key={g.id}
                className={`chip ${genFilter === g.id ? "active" : ""}`}
                onClick={() => setGenFilter(genFilter === g.id ? null : g.id)}
              >
                {g.yearStart}
              </button>
            ))}
          </div>
          <div className="filter-row">
            <span className="filter-label">CATEGORY</span>
            <button
              className={`chip ${catFilter === null ? "active" : ""}`}
              onClick={() => setCatFilter(null)}
            >
              Semua
            </button>
            {allCategories.map((c) => (
              <button
                key={c}
                className={`chip ${catFilter === c ? "active" : ""}`}
                onClick={() => setCatFilter(catFilter === c ? null : c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="filter-row">
            <span className="filter-label">YEAR</span>
            <button
              className={`chip ${yearFilter === null ? "active" : ""}`}
              onClick={() => setYearFilter(null)}
            >
              Semua
            </button>
            {years.map((y) => (
              <button
                key={y}
                className={`chip ${yearFilter === y ? "active" : ""}`}
                onClick={() => setYearFilter(yearFilter === y ? null : y)}
              >
                {y}
              </button>
            ))}
          </div>
        </div>

        {/* ── Isi arsip per generasi (kronologis) ── */}
        {generations.map((generation) => {
          const people = peopleOfGeneration(generation.id).filter((p) =>
            matchesFilter(p.id)
          );
          if (people.length === 0 && (catFilter || yearFilter)) return null;
          return (
            <section key={generation.id} className="archive-generation">
              <div className="gen-head">
                <h2 style={{ color: generation.accent }}>{generation.name}</h2>
                <span className="muted">
                  {generation.yearStart}–{generation.yearEnd}
                </span>
                <button className="link" onClick={() => goToGeneration(generation.id)}>
                  Kunjungi zonanya di 3D →
                </button>
              </div>
              <p className="gen-desc">{generation.description}</p>
              <ul className="gen-milestones">
                {generation.milestones.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>

              <div className="people-grid">
                {people.map((person) => {
                  const achievements = achievementsOfPerson(person.id).filter(
                    (a) =>
                      (!catFilter || a.category === catFilter) &&
                      (!yearFilter || a.year === yearFilter)
                  );
                  return (
                    <article key={person.id} className="person-card">
                      <div
                        className="person-avatar"
                        style={{ borderColor: generation.accent }}
                      >
                        {person.photoUrl ? (
                          <img src={person.photoUrl} alt={person.name} />
                        ) : (
                          person.name
                            .replace(/\[.*?\]\s*/g, "")
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join("")
                        )}
                      </div>
                      <h3>{person.name}</h3>
                      <p className="role">{person.role}</p>
                      <ul className="card-achievements">
                        {(achievements.length > 0
                          ? achievements
                          : achievementsOfPerson(person.id)
                        ).map((a) => (
                          <li key={a.id}>
                            {a.year} · {a.title}
                          </li>
                        ))}
                      </ul>
                      <div className="card-actions">
                        <button
                          className="btn-ghost small"
                          onClick={() => {
                            playInteract("open");
                            openExhibition(person.id);
                          }}
                        >
                          Baca profil
                        </button>
                        <button
                          className="btn-gold small"
                          onClick={() => goToPerson(person.id, true)}
                        >
                          Lihat di 3D
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* ── Timeline organisasi ── */}
        <section className="archive-generation">
          <div className="gen-head">
            <h2>THE JOURNEY OF KMH</h2>
          </div>
          <ul className="org-timeline">
            {dataset.organizationTimeline.map((event, i) => (
              <li key={i}>
                <span className="tl-year">{event.year}</span>
                <span>
                  <strong>{event.title}</strong>
                  <br />
                  <span className="muted">{event.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Masa depan ── */}
        <section className="archive-future">
          <h2>THE NEXT GENERATION</h2>
          <p>“The next chapter has not been written yet.”</p>
          <button className="btn-gold" onClick={goToFuture}>
            Kunjungi ruang masa depan →
          </button>
        </section>
      </div>
    </div>
  );
}
