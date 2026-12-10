<p align="center">
  <img src="public/logo.svg" alt="Logo Spectrum-IDR" width="112" height="112" />
</p>

<h1 align="center">Spectrum-IDR</h1>

<p align="center">
  Visualisasi spektrum audio real-time di browser, dengan nuansa kurs USD/IDR.
</p>

<p align="center">
  <a href="https://andikapramudya-project.github.io/Spectrum-IDR/"><img alt="Demo" src="https://img.shields.io/badge/demo-GitHub%20Pages-22d3ee?style=flat-square&logo=github&logoColor=white" /></a>
  <a href="https://github.com/andikapramudya-project/Spectrum-IDR/actions/workflows/deploy.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/andikapramudya-project/Spectrum-IDR/deploy.yml?branch=main&style=flat-square&label=deploy" /></a>
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" />
</p>

<p align="center">
  <a href="https://andikapramudya-project.github.io/Spectrum-IDR/"><strong>Buka Demo</strong></a> ·
  <a href="#fitur">Fitur</a> ·
  <a href="#memulai">Memulai</a> ·
  <a href="#deploy">Deploy</a> ·
  <a href="#batasan">Batasan</a>
</p>

---

## Tentang

**Spectrum-IDR** memutar berkas audio dari perangkat Anda dan menggambar spektrum frekuensinya secara real-time menggunakan Web Audio API. Antarmukanya bertema gelap bernuansa neon dan dilengkapi kartu kurs USD/IDR sebagai elemen visual. Seluruh pemrosesan berjalan di browser, sehingga audio tidak pernah diunggah ke server.

## Fitur

| Fitur | Keterangan |
| --- | --- |
| Unggah audio | MP3, WAV, FLAC, OGG, AAC, dan M4A, dengan validasi format |
| Lima mode visual | `BASS`, `MID`, `FULL`, `WAVE`, dan `MAKS` (puncak maksimum) |
| Analisis real-time | `AnalyserNode` dengan FFT 2048 dan smoothing 0,82 |
| Pemutar terintegrasi | Kontrol putar, jeda, dan posisi langsung di halaman |
| Kartu kurs USD/IDR | Ditampilkan berdampingan dengan visualisasi |
| Responsif | Nyaman di ponsel maupun desktop |

## Teknologi

- [React 18](https://react.dev/) dan [TypeScript 5](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/) untuk pengembangan dan build
- [Tailwind CSS 3](https://tailwindcss.com/) untuk gaya
- [Lucide](https://lucide.dev/) untuk ikon
- Web Audio API bawaan browser

## Memulai

Prasyarat: Node.js 20 atau lebih baru, beserta npm.

```sh
git clone https://github.com/andikapramudya-project/Spectrum-IDR.git
cd Spectrum-IDR
npm ci
npm run dev
```

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan di `127.0.0.1` |
| `npm run build` | Type-check lalu build produksi ke `dist/` |
| `npm run preview` | Mempratinjau hasil build secara lokal |

## Deploy

Situs dipublikasikan di **https://andikapramudya-project.github.io/Spectrum-IDR/** melalui GitHub Actions ([`deploy.yml`](.github/workflows/deploy.yml)). Workflow berjalan otomatis setiap ada push ke `main`, dan dapat dijalankan manual dari tab **Actions**.

Pengaturan satu kali: buka **Settings → Pages**, lalu pada **Build and deployment → Source** pilih **GitHub Actions**. Jika masih *Deploy from a branch*, GitHub akan menayangkan `index.html` mentah dan halaman tampil kosong.

`vite.config.ts` memakai `base: './'` agar aset termuat benar di subpath `/Spectrum-IDR/`, dan `public/.nojekyll` menonaktifkan pemrosesan Jekyll.

## Struktur Proyek

```text
.github/workflows/deploy.yml   Build dan deploy ke GitHub Pages
public/                        Logo, favicon, dan .nojekyll
src/
  App.tsx                      Susunan halaman
  components/                  AudioUploader, AudioPlayer, ModeSelector,
                               SpectrumVisualizer, ExchangeRateCard
  hooks/useAudioAnalyzer.ts    Analisis audio real-time
  lib/exchangeRate.ts          Sumber data kurs
```

## Batasan

- **Kurs masih data contoh.** `exchangeRate.ts` mengembalikan nilai tetap yang ditandai sebagai data sementara dan belum terhubung ke API kurs.
- **Tautan YouTube hanya divalidasi.** Memutar audio dari YouTube membutuhkan backend proxy yang belum tersedia.
- Belum ada suite pengujian otomatis.

## Peta Jalan

- [ ] Hubungkan kartu kurs ke API kurs sungguhan
- [ ] Tambahkan pengujian otomatis
