import { useEffect, useRef, useState } from "react";
import { useAppStore } from "../state/useAppStore";
import { searchArchive, type SearchResult } from "../data/queries";
import { goToGeneration, goToPerson } from "./navigation";
import { playInteract } from "../audio/audio";

/** Antarmuka arsip museum: pencarian orang / generasi / prestasi / tahun. */
export function SearchOverlay() {
  const open = useAppStore((s) => s.searchOpen);
  const setOpen = useAppStore((s) => s.setSearchOpen);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Buka dengan "/" saat menjelajah
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useAppStore.getState();
      if (e.key === "/" && s.mode === "explore" && !s.searchOpen) {
        e.preventDefault();
        document.exitPointerLock?.();
        setOpen(true);
      }
      if (e.key === "Escape" && s.searchOpen) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setResults([]);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  if (!open) return null;

  const onChange = (value: string) => {
    setQuery(value);
    setResults(searchArchive(value));
  };

  const onPick = (r: SearchResult) => {
    playInteract("open");
    if (r.kind === "person") goToPerson(r.person.id, true);
    else if (r.kind === "achievement") goToPerson(r.achievement.personId, true);
    else goToGeneration(r.generation.id);
    setOpen(false);
  };

  return (
    <div className="overlay search" onClick={() => setOpen(false)}>
      <div className="search-box" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">MUSEUM ARCHIVE INDEX</p>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Cari orang, generasi, prestasi, tahun, kategori…"
          spellCheck={false}
        />

        <ul className="search-results">
          {results.map((r, i) => {
            if (r.kind === "person") {
              return (
                <li key={`p-${i}`}>
                  <button onClick={() => onPick(r)}>
                    <span className="res-kind">PERSON</span>
                    <span className="res-main">{r.person.name}</span>
                    <span className="res-sub">
                      {r.person.role} · {r.generation?.name}
                    </span>
                  </button>
                </li>
              );
            }
            if (r.kind === "achievement") {
              return (
                <li key={`a-${i}`}>
                  <button onClick={() => onPick(r)}>
                    <span className="res-kind">ACHIEVEMENT</span>
                    <span className="res-main">{r.achievement.title}</span>
                    <span className="res-sub">
                      {r.achievement.year} · {r.achievement.category} · {r.person?.name}
                    </span>
                  </button>
                </li>
              );
            }
            return (
              <li key={`g-${i}`}>
                <button onClick={() => onPick(r)}>
                  <span className="res-kind">GENERATION</span>
                  <span className="res-main">{r.generation.name}</span>
                  <span className="res-sub">
                    {r.generation.yearStart}–{r.generation.yearEnd}
                  </span>
                </button>
              </li>
            );
          })}
          {query.trim().length >= 2 && results.length === 0 && (
            <li className="muted search-empty">Tidak ada entri arsip yang cocok.</li>
          )}
        </ul>

        <p className="search-hint">Pilih hasil untuk berpindah langsung ke pamerannya · ESC untuk menutup</p>
      </div>
    </div>
  );
}
