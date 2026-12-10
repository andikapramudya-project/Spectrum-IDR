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

**Spectrum-IDR** memutar berkas audio dari perangkat Anda dan menggambar spektrumnya secara real-time menggunakan Web Audio API, dibungkus dalam kartu kurs bergaya Google (mode gelap). Kurs default **1 USD = 18.395,15 IDR**; saat audio diputar, angkanya naik mengikuti energi lagu sebagai efek visual (kecil untuk lagu datar, melonjak di reff atau bagian penuh bass). Seluruh pemrosesan berjalan di browser, sehingga audio tidak pernah diunggah ke server.

## Fitur

| Fitur | Keterangan |
| --- | --- |
| Kartu kurs USD/IDR | Gaya Google: kurs dasar default 18.395,15 yang bisa diatur, konverter USD ke Rupiah, tombol Bagikan (membagikan tautan situs; salin tautan jika perangkat tidak mendukung) dan Ikuti (membuka akun GitHub), tombol Analisis USD/IDR |
| Kurs dasar bisa diatur | Ketik angka di kolom Rupiah, atau buka dengan `?rate=18400,25`. Setiap halaman dibuka ulang, kurs kembali ke default 18.395,15 |
| Kurs mengikuti lagu | Lagu datar hanya bergerak kecil mengikuti nada; bagian reff atau yang penuh bass melonjak tajam (hingga ± 33%) |
| Lima mode visual | `BASS` (0–500 Hz), `MID` (0,5–4,5 kHz), `FULL` (0–20 kHz), `WAVE` (gelombang), `MAKS` (puncak tertahan) |
| Grafik real-time | Garis hijau dengan sumbu frekuensi dan skala otomatis, FFT 2048 |
| Menu sumber audio | Unggah atau seret file MP3, WAV, FLAC, OGG, AAC, M4A; opsi balik horizontal |
| Pemutar | Putar/jeda, geser posisi, dan atur volume |
| Ramah ponsel | Tata letak 320–1280 px tanpa scroll horizontal, tombol ramah sentuh, audio dimulai dari ketukan pengguna |

## Teknologi

- [React 18](https://react.dev/) dan [TypeScript 5](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/) untuk pengembangan dan build
- CSS biasa tanpa framework, agar bundel tetap ringan (± 3 kB CSS gzip)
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
  App.tsx                      Kartu kurs, konverter, dan susunan halaman
  components/SpectrumChart.tsx Grafik spektrum (canvas) dan sumbu
  components/PlaybackBar.tsx   Pemutar audio
  components/SourceDrawer.tsx  Menu sumber audio dan opsi visual
  hooks/useAudioAnalyzer.ts    AudioContext dan AnalyserNode
  lib/exchangeRate.ts          Kurs dasar, ?rate=, lonjakan kurs, dan format Rupiah
  lib/audioEnergy.ts           Skor energi lagu (bobot bass)
```

## Batasan

- **Kurs bukan data pasar.** Tidak ada API kurs; teks "Dari Morningstar" hanya meniru tampilan Google. Samakan dengan kondisi terkini dengan mengetik kurs di kolom Rupiah, memakai `?rate=`, atau mengubah `DEFAULT_USD_IDR` di `src/lib/exchangeRate.ts`.
- **Tautan YouTube hanya divalidasi.** Memutar audio dari YouTube membutuhkan server backend yang tidak tersedia di GitHub Pages.
- Belum ada suite pengujian otomatis.

## Kredit

Gaya kartu terinspirasi dari kartu konversi mata uang Google, dan tata letak awal dari [spectrum-idr](https://github.com/schzophree/spectrum-idr) karya schzophree.

## Peta Jalan

- [ ] Hubungkan kartu kurs ke API kurs sungguhan
- [ ] Tambahkan pengujian otomatis
