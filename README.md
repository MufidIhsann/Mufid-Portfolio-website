# Portofolio Muhammad Mufid Ihsan

Portofolio 3D bertema "AI & Software Engineering Universe". Satu kanvas WebGL dijelajahi kamera saat scroll:
motherboard → neural network → ikon teknologi → sertifikat → galeri heliks proyek → konstelasi pengalaman → portal kontak.

## Menjalankan

```bash
npm install
npm run dev            # server pengembangan
npm run build          # hasil produksi di dist/, siap untuk Vercel
npm run build:single   # satu file HTML yang bisa dibuka dengan klik ganda
```

Di Vercel: import repo, pilih preset **Vite**. Tidak perlu environment variable.

## Yang masih perlu Anda isi

| Apa | Di mana |
| --- | --- |
| Link GitHub dan email | `src/data/content.ts` → `CONTACT` |
| Sertifikat (gambar asli) | `public/certificates/` dan `src/data/certificates.ts` |
| Kontribusi Anda, stack, screenshot, link untuk MOI Brands | `src/data/content.ts` → `PROJECTS` |
| Kontribusi, screenshot, link untuk Daily Habit Tracker | `src/data/content.ts` → `PROJECTS` |
| Periksa kalimat kontribusi SmartCafe dan portofolio | `src/data/content.ts` → `PROJECTS` |

Nilai yang dikosongkan tidak dikarang: tombolnya disembunyikan atau diberi tulisan "not added yet".

### Menambah sertifikat

1. Simpan gambarnya, misalnya `public/certificates/nama-kursus.webp`.
2. Tambahkan ke `src/data/certificates.ts`:

```ts
export const CERTIFICATES: Certificate[] = [
  {
    title: 'Judul persis seperti di sertifikat',
    organization: 'Penerbit',
    date: '2026-05-20',
    image: 'nama-kursus.webp',
    verifyUrl: 'https://...', // boleh dihapus
  },
]
```

### Menambah screenshot proyek

Simpan sebagai `.webp` di `public/projects/`, lalu tulis nama filenya (tanpa `.webp`) di `images` pada proyek itu.

## Struktur

```
src/
  data/         semua teks dan daftar sertifikat
  components/   halaman: hero, sertifikat, proyek, pengalaman, kontak
  three/        dunia 3D: Board, Laptop, Core, Ecosystem, Helix, Constellation, Portal, World (rute kamera)
  lib/          scroll, state, pemuatan aset
public/
  img/ projects/ certificates/ fallback/
```

## Performa dan aksesibilitas

- Dunia 3D dimuat terpisah (lazy) dan hanya menggambar wilayah yang dekat dengan kamera.
- Komponen yang berulang memakai instancing.
- Di ponsel: resolusi lebih rendah, partikel lebih sedikit, tanpa efek bloom.
- Jika pengguna mengaktifkan "reduce motion" atau perangkat tidak mendukung WebGL 2, situs berganti ke
  tata letak statis dengan gambar dari adegan 3D.
- Semua geometri dibuat lewat kode, jadi tidak ada model GLB yang perlu diunduh.

## Catatan aset

- Logo teknologi berasal dari paket [simple-icons](https://simpleicons.org), berwarna perak dan memakai warna merek saat dipilih. Logo Docker adalah versi baru
  (November 2026) yang tidak lagi membawa kontainer. "Machine Learning" dan "AI" tidak punya logo resmi,
  jadi digambar sebagai diagram.
- Gambar render referensi tidak disalin ke dalam situs.
- Foto potret hanya diperkecil ukurannya.
