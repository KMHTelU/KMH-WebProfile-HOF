import { demoDataset } from "./demoData";
import { fetchHallDataset } from "./api";
import type {
  Achievement,
  AchievementCategory,
  Generation,
  Person,
} from "./types";
import type { HallDataset } from "./types";

// Satu-satunya titik akses data. Objek `dataset` dimulai dari data demo lalu
// DITUKAR isinya dengan data API (initHallData) sebelum dunia 3D dirender.
export const dataset: HallDataset = {
  generations: [...demoDataset.generations],
  people: [...demoDataset.people],
  achievements: [...demoDataset.achievements],
  organizationTimeline: [...demoDataset.organizationTimeline],
};

/** true selama museum masih menampilkan data demo (arsip API kosong/gagal). */
export let isDemoData = true;

let genById = new Map(dataset.generations.map((g) => [g.id, g]));
let personById = new Map(dataset.people.map((p) => [p.id, p]));

function rebuildIndexes() {
  genById = new Map(dataset.generations.map((g) => [g.id, g]));
  personById = new Map(dataset.people.map((p) => [p.id, p]));
}

/**
 * Muat arsip dari backend; bila kosong/gagal, tetap memakai data demo.
 * WAJIB selesai sebelum scene 3D dibangun (layout bergantung jumlah generasi).
 */
export async function initHallData(): Promise<void> {
  const remote = await fetchHallDataset();
  if (remote) {
    dataset.generations = remote.generations;
    dataset.people = remote.people;
    dataset.achievements = remote.achievements;
    // Timeline boleh kosong di API meski generasi terisi.
    dataset.organizationTimeline =
      remote.organizationTimeline.length > 0
        ? remote.organizationTimeline
        : dataset.organizationTimeline;
    isDemoData = false;
  }
  rebuildIndexes();
}

export const getGeneration = (id: string): Generation | undefined => genById.get(id);
export const getPerson = (id: string): Person | undefined => personById.get(id);

export const peopleOfGeneration = (generationId: string): Person[] =>
  dataset.people.filter((p) => p.generationId === generationId);

export const achievementsOfPerson = (personId: string): Achievement[] =>
  dataset.achievements.filter((a) => a.personId === personId);

export const generationOfPerson = (personId: string): Generation | undefined => {
  const p = personById.get(personId);
  return p ? genById.get(p.generationId) : undefined;
};

export const allCategories: AchievementCategory[] = [
  "Academic",
  "Competition",
  "Leadership",
  "Community Service",
  "Arts & Culture",
  "Technology",
  "Entrepreneurship",
  "Sports",
  "Other",
];

export const allYears = (): number[] =>
  [...new Set(dataset.achievements.map((a) => a.year))].sort((a, b) => a - b);

// ── Pencarian arsip ──

export type SearchResult =
  | { kind: "person"; person: Person; generation: Generation | undefined }
  | { kind: "achievement"; achievement: Achievement; person: Person | undefined }
  | { kind: "generation"; generation: Generation };

export function searchArchive(query: string): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const hit = (text: string | undefined | null) =>
    (text ?? "").toLowerCase().includes(q);

  const results: SearchResult[] = [];

  for (const generation of dataset.generations) {
    if (
      hit(generation.name) ||
      hit(String(generation.yearStart)) ||
      hit(generation.description)
    ) {
      results.push({ kind: "generation", generation });
    }
  }
  for (const person of dataset.people) {
    if (hit(person.name) || hit(person.role) || hit(person.fields.join(" "))) {
      results.push({ kind: "person", person, generation: genById.get(person.generationId) });
    }
  }
  for (const achievement of dataset.achievements) {
    if (
      hit(achievement.title) ||
      hit(achievement.category) ||
      hit(String(achievement.year)) ||
      hit(achievement.organization) ||
      hit(achievement.result)
    ) {
      results.push({
        kind: "achievement",
        achievement,
        person: personById.get(achievement.personId),
      });
    }
  }

  return results.slice(0, 24);
}

// ── Filter arsip ──

export interface ArchiveFilter {
  generationId: string | null;
  category: AchievementCategory | null;
  year: number | null;
}

export function filterAchievements(filter: ArchiveFilter): Achievement[] {
  return dataset.achievements.filter((a) => {
    if (filter.category && a.category !== filter.category) return false;
    if (filter.year && a.year !== filter.year) return false;
    if (filter.generationId) {
      const person = personById.get(a.personId);
      if (!person || person.generationId !== filter.generationId) return false;
    }
    return true;
  });
}
