<h1 align="center">IDR Audio Spectrum</h1>

<p align="center">Visualisasi spektrum audio real-time dengan nuansa kurs USD/IDR.</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Status" src="https://img.shields.io/badge/status-eksperimental-d97706?style=flat-square" />
</p>

<p align="center">
  <a href="https://andikapramudya-project.github.io/Spectrum-IDR/"><strong>Buka demo langsung</strong></a>
</p>

<p align="center">
  <a href="#fitur">Fitur</a> ·
  <a href="#menjalankan">Menjalankan</a> ·
  <a href="#deploy-ke-github-pages">Deploy</a> ·
  <a href="#batasan-saat-ini">Batasan</a>
</p>

---

## Ringkasan

Spectrum-IDR memutar berkas audio dan menampilkan spektrumnya secara real-time dengan Web Audio API. Di sampingnya ada kartu kurs USD/IDR sebagai konsep visual. Proyek ini bersifat eksperimen antarmuka.

## Fitur

- **Unggah audio** MP3, WAV, FLAC, OGG, AAC, dan M4A, dengan validasi format.
- **Lima mode visualisasi:** `BASS`, `MID`, `FULL`, `WAVE`, dan `MAKS` (puncak maksimum).
- **Analisis real-time** memakai `AnalyserNode` (FFT 2048, smoothing 0,82).
- **Pemutar audio** terintegrasi.
- **Kartu kurs USD/IDR** pada antarmuka.
- **Tampilan responsif** dengan tema gelap bernuansa neon.

## Menjalankan

Memerlukan Node.js dan npm.

```sh
npm ci
npm run dev       # server pengembangan di 127.0.0.1 (alamat tampil di terminal)
npm run build     # type-check dan build ke dist/
npm run preview   # pratinjau hasil build
```

Hasil build ada di `dist/`.

## Deploy ke GitHub Pages

Situs: **https://andikapramudya-project.github.io/Spectrum-IDR/**

Deploy berjalan otomatis lewat GitHub Actions (`.github/workflows/deploy.yml`) setiap ada push ke `main`, dan bisa dijalankan manual dari tab **Actions** → *Deploy ke GitHub Pages* → **Run workflow**.

Pengaturan satu kali di repositori:

1. Buka **Settings → Pages**.
2. Pada **Build and deployment → Source**, pilih **GitHub Actions** (bukan *Deploy from a branch*).

Catatan teknis:

- `vite.config.ts` memakai `base: './'` sehingga aset termuat benar di subpath `/Spectrum-IDR/`.
- `public/.nojekyll` menonaktifkan pemrosesan Jekyll di GitHub Pages.
- Hasil build tidak di-commit; `dist/` dibuat ulang oleh workflow.

## Struktur

```text
src/
  App.tsx                    Susunan halaman
  components/                AudioUploader, AudioPlayer, ModeSelector,
                             SpectrumVisualizer, ExchangeRateCard
  hooks/useAudioAnalyzer.ts  Analisis audio real-time
  lib/exchangeRate.ts        Sumber data kurs
```

## Batasan saat ini

- **Kurs masih data contoh.** `exchangeRate.ts` mengembalikan nilai tetap (placeholder) dan menandainya sebagai data sementara; belum terhubung ke API kurs.
- **Tautan YouTube hanya divalidasi**, belum dapat diputar. Mengambil audio dari YouTube memerlukan backend proxy yang tidak disertakan.

## Status validasi

Build TypeScript/Vite lulus (22 November 2026). Belum ada suite pengujian otomatis.
