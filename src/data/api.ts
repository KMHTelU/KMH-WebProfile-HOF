import type {
  Achievement,
  AchievementCategory,
  Generation,
  HallDataset,
  Person,
  TimelineEvent,
} from "./types";

// Klien API museum. Respons backend: { status, message, data: { generations,
// people, achievements, timeline } } dari GET /api/hall-of-fame.

const API_BASE: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || "/api";

const VALID_CATEGORIES = new Set<AchievementCategory>([
  "Academic",
  "Competition",
  "Leadership",
  "Community Service",
  "Arts & Culture",
  "Technology",
  "Entrepreneurship",
  "Sports",
  "Other",
]);

const asCategory = (v: unknown): AchievementCategory =>
  VALID_CATEGORIES.has(v as AchievementCategory) ? (v as AchievementCategory) : "Other";

const str = (v: unknown): string => (v === null || v === undefined ? "" : String(v));
const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((x) => String(x ?? "")).filter(Boolean) : [];

type Row = Record<string, any>;

const FALLBACK_ACCENTS = ["#d4af37", "#c98f4a", "#b8863b", "#d9b45c", "#caa055"];

function mapDataset(data: Row): HallDataset {
  const generations: Generation[] = (data.generations as Row[]).map((g, i) => ({
    id: str(g.id),
    name: str(g.name) || `GENERATION ${str(g.year_start)}`,
    yearStart: Number(g.year_start) || 0,
    yearEnd: Number(g.year_end) || 0,
    description: str(g.description),
    milestones: strList(g.milestones),
    accent: str(g.accent) || FALLBACK_ACCENTS[i % FALLBACK_ACCENTS.length],
  }));

  const people: Person[] = Array.isArray(data.people)
    ? (data.people as Row[]).map((p) => ({
        id: str(p.id),
        name: str(p.name),
        generationId: str(p.generation_id),
        role: str(p.role),
        studyProgram: str(p.study_program),
        biography: str(p.biography),
        contributions: str(p.contributions),
        legacy: str(p.legacy),
        quote: str(p.quote) || undefined,
        fields: strList(p.fields).map(asCategory),
        photoUrl: str(p.photo_url) || undefined,
      }))
    : [];

  const achievements: Achievement[] = Array.isArray(data.achievements)
    ? (data.achievements as Row[]).map((a) => ({
        id: str(a.id),
        personId: str(a.person_id),
        title: str(a.title),
        category: asCategory(a.category),
        year: Number(a.year) || 0,
        organization: str(a.organization),
        result: str(a.result),
        description: str(a.description),
      }))
    : [];

  const organizationTimeline: TimelineEvent[] = Array.isArray(data.timeline)
    ? (data.timeline as Row[]).map((t) => ({
        year: str(t.year),
        title: str(t.title),
        description: str(t.description),
      }))
    : [];

  return { generations, people, achievements, organizationTimeline };
}

/**
 * Ambil arsip Hall of Fame dari backend. Mengembalikan null bila gagal atau
 * arsipnya masih kosong — pemanggil lalu memakai data demo sebagai fallback.
 */
export async function fetchHallDataset(): Promise<HallDataset | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${API_BASE}/hall-of-fame`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Row;
    const data = json?.data as Row | undefined;
    if (!data || !Array.isArray(data.generations) || data.generations.length === 0) {
      return null;
    }
    return mapDataset(data);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
