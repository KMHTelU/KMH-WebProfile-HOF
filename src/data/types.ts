// Model data Hall of Fame. Renderer 3D dan Archive View sama-sama membaca
// struktur ini, jadi mengganti data demo dengan data KMH asli cukup dilakukan
// di demoData.ts tanpa menyentuh scene 3D.

export type AchievementCategory =
  | "Academic"
  | "Competition"
  | "Leadership"
  | "Community Service"
  | "Arts & Culture"
  | "Technology"
  | "Entrepreneurship"
  | "Sports"
  | "Other";

export interface Generation {
  id: string;
  name: string;
  yearStart: number;
  yearEnd: number;
  description: string;
  milestones: string[];
  /** Warna aksen zona (pencahayaan lingkungan berubah halus per generasi). */
  accent: string;
}

export interface Person {
  id: string;
  name: string;
  generationId: string;
  role: string;
  studyProgram: string;
  biography: string;
  contributions: string;
  legacy: string;
  /**
   * Kutipan terverifikasi. Jangan pernah mengarang kutipan orang sungguhan —
   * biarkan undefined bila tidak ada data terverifikasi.
   */
  quote?: string;
  fields: AchievementCategory[];
  /** URL foto asli (dari media backend); tanpa ini dipakai potret prosedural. */
  photoUrl?: string;
}

export interface Achievement {
  id: string;
  personId: string;
  title: string;
  category: AchievementCategory;
  year: number;
  organization: string;
  result: string;
  description: string;
}

export interface TimelineEvent {
  year: string;
  title: string;
  description: string;
}

export interface HallDataset {
  generations: Generation[];
  people: Person[];
  achievements: Achievement[];
  organizationTimeline: TimelineEvent[];
}
