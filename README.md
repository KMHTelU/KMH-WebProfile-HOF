# KMH Hall of Fame

Museum digital 3D interaktif — *"A living archive of people, generations, and contributions."*

Pengunjung berjalan dalam sudut pandang orang pertama menyusuri sejarah KMH:
atrium (monumen, Legacy Wall, Organization Timeline) → koridor zona generasi →
ruang **THE NEXT GENERATION**.

> **DEMO DATA — REPLACE WITH VERIFIED KMH DATA**
> Seluruh orang/prestasi/tahun di `src/data/demoData.ts` fiktif dan berlabel
> placeholder. Ganti dengan data terverifikasi sebelum rilis.

## Menjalankan

```bash
npm install
npm run dev      # dev server
npm run build    # type-check + build produksi
npm run preview  # serve hasil build
```

## Kontrol

| Aksi | Desktop | Mobile |
|---|---|---|
| Bergerak | WASD / panah (Shift = lari) | joystick kiri |
| Melihat | mouse (klik kanvas untuk mengunci) | geser separuh kanan layar |
| Interaksi | klik / E | ketuk tombol prompt |
| Cari arsip | `/` atau tombol SEARCH | tombol SEARCH |
| Lepas kursor / tutup | ESC | — |

## Arsitektur

```
src/
  data/       model + dataset demo + query/pencarian/filter (satu titik ganti data)
  state/      zustand store (mode, seleksi, kualitas, aksesibilitas)
  systems/    player controller (FPS + sentuh), registry interaksi, input sentuh
  world/      scene 3D: hall, monumen, zona generasi, exhibit, artefak,
              legacy wall, timeline, ruang masa depan, cahaya, partikel, post-fx
  ui/         overlay 2D: intro, HUD, exhibition, inspeksi, search, ARCHIVE view,
              settings, kontrol sentuh
  audio/      soundscape WebAudio prosedural (tanpa berkas audio)
  utils/      tekstur teks/potret berbasis canvas (tanpa fetch font eksternal)
```

Scene 3D **data-driven**: zona generasi, exhibit orang, artefak, dan plakat
Legacy Wall dihasilkan dari dataset — tidak ada orang yang di-hardcode ke scene.

## Performa & aksesibilitas

- Kualitas otomatis (high/medium/low) berdasarkan perangkat; bisa diubah di ⚙.
  Tingkat rendah mematikan bayangan, post-processing, dan partikel.
- Reduced motion (mengikuti `prefers-reduced-motion`, bisa dioverride).
- Audio ambient sangat pelan, bisa dimatikan; mulai hanya setelah gestur.
- **ARCHIVE view**: seluruh isi museum dapat dibaca dalam mode 2D konvensional,
  dengan tombol lompat langsung ke pameran 3D terkait.
