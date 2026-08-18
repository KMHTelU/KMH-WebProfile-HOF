import type { HallDataset } from "./types";

/**
 * ============================================================================
 *  DEMO DATA — REPLACE WITH VERIFIED KMH DATA
 * ============================================================================
 *  Seluruh orang, prestasi, tahun, dan peristiwa di berkas ini FIKTIF dan
 *  hanya untuk mendemonstrasikan sistem. Tidak ada satu pun yang merupakan
 *  sejarah KMH yang sebenarnya. Ganti dengan data terverifikasi sebelum rilis.
 * ============================================================================
 */

export const DEMO_DISCLAIMER = "DEMO DATA — REPLACE WITH VERIFIED KMH DATA";

export const demoDataset: HallDataset = {
  generations: [
    {
      id: "gen-2022",
      name: "GENERATION 2022",
      yearStart: 2022,
      yearEnd: 2023,
      description:
        "[GENERATION PLACEHOLDER] Periode demonstrasi pertama. Deskripsi arah kepengurusan, fokus program, dan konteks zaman ditulis di sini.",
      milestones: [
        "[MILESTONE PLACEHOLDER] Program kerja perdana",
        "[MILESTONE PLACEHOLDER] Kolaborasi lintas organisasi",
        "[MILESTONE PLACEHOLDER] Perayaan hari besar pertama era ini",
      ],
      accent: "#d4af37",
    },
    {
      id: "gen-2023",
      name: "GENERATION 2023",
      yearStart: 2023,
      yearEnd: 2024,
      description:
        "[GENERATION PLACEHOLDER] Periode demonstrasi kedua. Menekankan kesinambungan: apa yang diwariskan dari generasi sebelumnya dan apa yang dikembangkan.",
      milestones: [
        "[MILESTONE PLACEHOLDER] Regenerasi kepengurusan",
        "[MILESTONE PLACEHOLDER] Program unggulan baru",
      ],
      accent: "#c98f4a",
    },
    {
      id: "gen-2024",
      name: "GENERATION 2024",
      yearStart: 2024,
      yearEnd: 2025,
      description:
        "[GENERATION PLACEHOLDER] Periode demonstrasi ketiga. Contoh generasi dengan pencapaian kompetisi dan pengabdian masyarakat.",
      milestones: [
        "[MILESTONE PLACEHOLDER] Prestasi kompetisi nasional",
        "[MILESTONE PLACEHOLDER] Bakti sosial tahunan",
        "[MILESTONE PLACEHOLDER] Digitalisasi arsip organisasi",
      ],
      accent: "#b8863b",
    },
    {
      id: "gen-2025",
      name: "GENERATION 2025",
      yearStart: 2025,
      yearEnd: 2026,
      description:
        "[GENERATION PLACEHOLDER] Periode demonstrasi keempat — era berjalan yang sedang menulis sejarahnya.",
      milestones: [
        "[MILESTONE PLACEHOLDER] Kepengurusan aktif",
        "[MILESTONE PLACEHOLDER] Program sedang berjalan",
      ],
      accent: "#d9b45c",
    },
  ],

  people: [
    // ── GENERATION 2022 ──
    {
      id: "p-a1",
      name: "Person Placeholder A1",
      generationId: "gen-2022",
      role: "[ROLE PLACEHOLDER] Ketua Umum",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography:
        "[BIOGRAPHY PLACEHOLDER] Biografi singkat: latar belakang akademik, keterlibatan organisasi, dan perjalanan personalnya di KMH.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Memimpin fondasi kepengurusan era demonstrasi dan merintis struktur program kerja.",
      legacy:
        "[LEGACY PLACEHOLDER] Struktur yang dirintisnya menjadi kerangka kerja yang dipakai generasi-generasi berikutnya.",
      fields: ["Leadership", "Community Service"],
    },
    {
      id: "p-a2",
      name: "Person Placeholder A2",
      generationId: "gen-2022",
      role: "[ROLE PLACEHOLDER] Koordinator Divisi",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography:
        "[BIOGRAPHY PLACEHOLDER] Biografi singkat anggota berprestasi bidang akademik.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Membangun budaya belajar bersama dan mentoring antaranggota.",
      legacy:
        "[LEGACY PLACEHOLDER] Program mentoring-nya diteruskan dan diperluas oleh generasi 2023.",
      fields: ["Academic"],
    },
    {
      id: "p-a3",
      name: "Person Placeholder A3",
      generationId: "gen-2022",
      role: "[ROLE PLACEHOLDER] Anggota Berprestasi",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat pegiat seni budaya.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Menghidupkan kegiatan seni dan budaya di lingkungan organisasi.",
      legacy:
        "[LEGACY PLACEHOLDER] Kelompok seni yang dibentuknya masih aktif hingga era berikutnya.",
      fields: ["Arts & Culture"],
    },

    // ── GENERATION 2023 ──
    {
      id: "p-b1",
      name: "Person Placeholder B1",
      generationId: "gen-2023",
      role: "[ROLE PLACEHOLDER] Ketua Umum",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat pemimpin periode 2023.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Memperluas jejaring eksternal dan kolaborasi antarkampus.",
      legacy:
        "[LEGACY PLACEHOLDER] Jejaring yang dibangunnya membuka jalan bagi program lintas kampus generasi 2024.",
      fields: ["Leadership"],
    },
    {
      id: "p-b2",
      name: "Person Placeholder B2",
      generationId: "gen-2023",
      role: "[ROLE PLACEHOLDER] Koordinator Teknologi",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat penggerak teknologi.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Merintis pengelolaan media digital dan tooling internal organisasi.",
      legacy:
        "[LEGACY PLACEHOLDER] Fondasi digitalnya menjadi cikal bakal arsip digital generasi 2024.",
      fields: ["Technology", "Competition"],
    },
    {
      id: "p-b3",
      name: "Person Placeholder B3",
      generationId: "gen-2023",
      role: "[ROLE PLACEHOLDER] Anggota Berprestasi",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat atlet organisasi.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Mengharumkan nama organisasi melalui kompetisi olahraga.",
      legacy:
        "[LEGACY PLACEHOLDER] Menginspirasi pembentukan komunitas olahraga rutin.",
      fields: ["Sports"],
    },

    // ── GENERATION 2024 ──
    {
      id: "p-c1",
      name: "Person Placeholder C1",
      generationId: "gen-2024",
      role: "[ROLE PLACEHOLDER] Ketua Umum",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat pemimpin periode 2024.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Menginisiasi digitalisasi arsip dan modernisasi identitas organisasi.",
      legacy:
        "[LEGACY PLACEHOLDER] Arsip digital yang dirintisnya menjadi dasar Hall of Fame ini.",
      quote:
        "[QUOTE PLACEHOLDER] Contoh tata letak kutipan — ganti dengan kutipan terverifikasi, atau hapus.",
      fields: ["Leadership", "Technology"],
    },
    {
      id: "p-c2",
      name: "Person Placeholder C2",
      generationId: "gen-2024",
      role: "[ROLE PLACEHOLDER] Juara Kompetisi",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat juara kompetisi nasional.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Membawa organisasi ke panggung kompetisi tingkat nasional.",
      legacy:
        "[LEGACY PLACEHOLDER] Membuka jalur pembinaan kompetisi untuk anggota baru.",
      fields: ["Competition", "Academic"],
    },
    {
      id: "p-c3",
      name: "Person Placeholder C3",
      generationId: "gen-2024",
      role: "[ROLE PLACEHOLDER] Koordinator Pengabdian",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat penggerak pengabdian masyarakat.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Memimpin program bakti sosial dan desa binaan.",
      legacy:
        "[LEGACY PLACEHOLDER] Pola kemitraan desa binaannya diadopsi sebagai program tahunan.",
      fields: ["Community Service"],
    },
    {
      id: "p-c4",
      name: "Person Placeholder C4",
      generationId: "gen-2024",
      role: "[ROLE PLACEHOLDER] Wirausahawan Muda",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat penggerak kewirausahaan.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Membangun unit usaha mandiri penyokong dana organisasi.",
      legacy:
        "[LEGACY PLACEHOLDER] Model pendanaan mandirinya diteruskan generasi 2025.",
      fields: ["Entrepreneurship"],
    },

    // ── GENERATION 2025 ──
    {
      id: "p-d1",
      name: "Person Placeholder D1",
      generationId: "gen-2025",
      role: "[ROLE PLACEHOLDER] Ketua Umum",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat pemimpin era berjalan.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Sedang memimpin kepengurusan aktif — sejarah masih ditulis.",
      legacy: "[LEGACY PLACEHOLDER] Warisannya akan dinilai oleh generasi berikutnya.",
      fields: ["Leadership"],
    },
    {
      id: "p-d2",
      name: "Person Placeholder D2",
      generationId: "gen-2025",
      role: "[ROLE PLACEHOLDER] Anggota Berprestasi",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat anggota berprestasi era berjalan.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Aktif membina komunitas belajar internal.",
      legacy: "[LEGACY PLACEHOLDER] Masih berjalan — belum tercatat penuh.",
      fields: ["Academic", "Community Service"],
    },
    {
      id: "p-d3",
      name: "Person Placeholder D3",
      generationId: "gen-2025",
      role: "[ROLE PLACEHOLDER] Kreator Media",
      studyProgram: "[STUDY PROGRAM PLACEHOLDER]",
      biography: "[BIOGRAPHY PLACEHOLDER] Biografi singkat kreator media era berjalan.",
      contributions:
        "[CONTRIBUTION PLACEHOLDER] Mengembangkan kanal publikasi dan dokumentasi organisasi.",
      legacy: "[LEGACY PLACEHOLDER] Masih berjalan — belum tercatat penuh.",
      fields: ["Arts & Culture", "Technology"],
    },
  ],

  achievements: [
    // A1
    {
      id: "ach-a1-1",
      personId: "p-a1",
      title: "[ACHIEVEMENT PLACEHOLDER] Penghargaan Kepemimpinan Kampus",
      category: "Leadership",
      year: 2022,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Penerima Penghargaan",
      description:
        "[DESCRIPTION PLACEHOLDER] Konteks penghargaan, proses seleksi, dan makna pencapaiannya.",
    },
    {
      id: "ach-a1-2",
      personId: "p-a1",
      title: "[ACHIEVEMENT PLACEHOLDER] Inisiator Program Kerja Perdana",
      category: "Community Service",
      year: 2022,
      organization: "KMH (demo)",
      result: "Program Terlaksana",
      description:
        "[DESCRIPTION PLACEHOLDER] Ringkasan program, dampak, dan pihak yang terlibat.",
    },
    // A2
    {
      id: "ach-a2-1",
      personId: "p-a2",
      title: "[ACHIEVEMENT PLACEHOLDER] Prestasi Akademik Terbaik",
      category: "Academic",
      year: 2022,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "IPK Tertinggi Angkatan (demo)",
      description: "[DESCRIPTION PLACEHOLDER] Konteks pencapaian akademik.",
    },
    {
      id: "ach-a2-2",
      personId: "p-a2",
      title: "[ACHIEVEMENT PLACEHOLDER] Pendiri Kelompok Belajar",
      category: "Academic",
      year: 2023,
      organization: "KMH (demo)",
      result: "Program Berkelanjutan",
      description: "[DESCRIPTION PLACEHOLDER] Cerita pembentukan kelompok belajar.",
    },
    // A3
    {
      id: "ach-a3-1",
      personId: "p-a3",
      title: "[ACHIEVEMENT PLACEHOLDER] Pentas Seni Budaya Tahunan",
      category: "Arts & Culture",
      year: 2022,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Penampil Utama",
      description: "[DESCRIPTION PLACEHOLDER] Konteks pementasan dan perannya.",
    },
    // B1
    {
      id: "ach-b1-1",
      personId: "p-b1",
      title: "[ACHIEVEMENT PLACEHOLDER] Forum Kolaborasi Antarkampus",
      category: "Leadership",
      year: 2023,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Inisiator Forum",
      description: "[DESCRIPTION PLACEHOLDER] Cerita pembentukan forum kolaborasi.",
    },
    {
      id: "ach-b1-2",
      personId: "p-b1",
      title: "[ACHIEVEMENT PLACEHOLDER] Delegasi Konferensi Nasional",
      category: "Leadership",
      year: 2024,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Delegasi Terpilih",
      description: "[DESCRIPTION PLACEHOLDER] Konteks keterpilihan sebagai delegasi.",
    },
    // B2
    {
      id: "ach-b2-1",
      personId: "p-b2",
      title: "[ACHIEVEMENT PLACEHOLDER] Hackathon Regional",
      category: "Competition",
      year: 2023,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Juara 2 (demo)",
      description: "[DESCRIPTION PLACEHOLDER] Ringkasan proyek dan tim.",
    },
    {
      id: "ach-b2-2",
      personId: "p-b2",
      title: "[ACHIEVEMENT PLACEHOLDER] Sistem Informasi Internal",
      category: "Technology",
      year: 2023,
      organization: "KMH (demo)",
      result: "Sistem Terpakai",
      description: "[DESCRIPTION PLACEHOLDER] Cerita pengembangan tooling internal.",
    },
    // B3
    {
      id: "ach-b3-1",
      personId: "p-b3",
      title: "[ACHIEVEMENT PLACEHOLDER] Turnamen Olahraga Antarunit",
      category: "Sports",
      year: 2023,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Juara 1 (demo)",
      description: "[DESCRIPTION PLACEHOLDER] Ringkasan turnamen dan perjalanan tim.",
    },
    // C1
    {
      id: "ach-c1-1",
      personId: "p-c1",
      title: "[ACHIEVEMENT PLACEHOLDER] Digitalisasi Arsip Organisasi",
      category: "Technology",
      year: 2024,
      organization: "KMH (demo)",
      result: "Arsip Digital Berdiri",
      description:
        "[DESCRIPTION PLACEHOLDER] Cerita proses digitalisasi arsip dan dampaknya.",
    },
    {
      id: "ach-c1-2",
      personId: "p-c1",
      title: "[ACHIEVEMENT PLACEHOLDER] Penghargaan Organisasi Terbaik",
      category: "Leadership",
      year: 2024,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Penerima Penghargaan",
      description: "[DESCRIPTION PLACEHOLDER] Konteks penghargaan organisasi.",
    },
    // C2
    {
      id: "ach-c2-1",
      personId: "p-c2",
      title: "[ACHIEVEMENT PLACEHOLDER] Kompetisi Nasional Bidang Studi",
      category: "Competition",
      year: 2024,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Juara 1 Nasional (demo)",
      description:
        "[DESCRIPTION PLACEHOLDER] Perjalanan menuju juara nasional: seleksi, final, tim.",
    },
    {
      id: "ach-c2-2",
      personId: "p-c2",
      title: "[ACHIEVEMENT PLACEHOLDER] Publikasi Ilmiah Mahasiswa",
      category: "Academic",
      year: 2024,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Terpublikasi",
      description: "[DESCRIPTION PLACEHOLDER] Ringkasan publikasi dan kontribusinya.",
    },
    {
      id: "ach-c2-3",
      personId: "p-c2",
      title: "[ACHIEVEMENT PLACEHOLDER] Beasiswa Prestasi",
      category: "Academic",
      year: 2025,
      organization: "[ORGANIZATION PLACEHOLDER]",
      result: "Penerima Beasiswa",
      description: "[DESCRIPTION PLACEHOLDER] Konteks beasiswa yang diterima.",
    },
    // C3
    {
      id: "ach-c3-1",
      personId: "p-c3",
      title: "[ACHIEVEMENT PLACEHOLDER] Bakti Sosial Desa Binaan",
      category: "Community Service",
      year: 2024,
      organization: "KMH (demo)",
      result: "Program Tahunan Lahir",
      description:
        "[DESCRIPTION PLACEHOLDER] Cerita program desa binaan dan kemitraan yang terbentuk.",
    },
    // C4
    {
      id: "ach-c4-1",
      personId: "p-c4",
      title: "[ACHIEVEMENT PLACEHOLDER] Unit Usaha Merchandise",
      category: "Entrepreneurship",
      year: 2024,
      organization: "KMH (demo)",
      result: "Unit Usaha Berdiri",
      description: "[DESCRIPTION PLACEHOLDER] Cerita berdirinya unit usaha mandiri.",
    },
    // D1
    {
      id: "ach-d1-1",
      personId: "p-d1",
      title: "[ACHIEVEMENT PLACEHOLDER] Kepengurusan Aktif 2025",
      category: "Leadership",
      year: 2025,
      organization: "KMH (demo)",
      result: "Sedang Berjalan",
      description: "[DESCRIPTION PLACEHOLDER] Era berjalan — catatan belum final.",
    },
    // D2
    {
      id: "ach-d2-1",
      personId: "p-d2",
      title: "[ACHIEVEMENT PLACEHOLDER] Komunitas Belajar Internal",
      category: "Academic",
      year: 2025,
      organization: "KMH (demo)",
      result: "Komunitas Aktif",
      description: "[DESCRIPTION PLACEHOLDER] Pembinaan komunitas belajar era berjalan.",
    },
    // D3
    {
      id: "ach-d3-1",
      personId: "p-d3",
      title: "[ACHIEVEMENT PLACEHOLDER] Kanal Dokumentasi Organisasi",
      category: "Arts & Culture",
      year: 2025,
      organization: "KMH (demo)",
      result: "Kanal Berjalan",
      description: "[DESCRIPTION PLACEHOLDER] Pengembangan kanal media era berjalan.",
    },
  ],

  organizationTimeline: [
    {
      year: "[YEAR]",
      title: "[EVENT PLACEHOLDER] Pendirian KMH",
      description:
        "Titik awal organisasi. Ganti dengan tahun dan cerita pendirian yang terverifikasi.",
    },
    {
      year: "[YEAR]",
      title: "[EVENT PLACEHOLDER] Transisi Organisasi Penting",
      description: "Perubahan struktur/arah organisasi yang signifikan.",
    },
    {
      year: "[YEAR]",
      title: "[EVENT PLACEHOLDER] Program Besar Pertama",
      description: "Program yang menjadi identitas organisasi.",
    },
    {
      year: "[YEAR]",
      title: "[EVENT PLACEHOLDER] Pencapaian Signifikan",
      description: "Prestasi organisasi yang menjadi tonggak sejarah.",
    },
    {
      year: "2026",
      title: "Era Berjalan",
      description: "Generasi aktif yang sedang menulis babak berikutnya.",
    },
  ],
};
