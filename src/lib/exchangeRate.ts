/** Kurs default 1 USD dalam Rupiah (10 Desember 2026). */
export const DEFAULT_USD_IDR = 18395.15;

/** Kenaikan maksimum sebagai rasio kurs dasar saat bagian lagu sangat penuh bass (≈ +6.000 dari 18.395). */
export const MAX_SWING_RATIO = 0.33;

/** Pengaruh frekuensi dominan: kurs bergerak kecil mengikuti nada, seperti versi awal. */
const DOMINANT_COEFFICIENT = 0.5;
const DOMINANT_CAP_HZ = 3000;

/**
 * Seberapa "penuh" bagian lagu saat ini (0..1) dari energi (0..1) dan rata-rata
 * energi jangka panjang. Lagu datar (energi rendah) menghasilkan 0; reff dan
 * bagian penuh bass menghasilkan mendekati 1. Bagian yang lebih penuh daripada
 * rata-rata lagunya (mis. masuk reff) diberi dorongan tambahan.
 */
export function surgeFromEnergy(energy: number, slowEnergy: number) {
  const full = Math.min(1, Math.max(0, (energy - 0.3) / 0.4));
  const lift = Math.min(1, Math.max(0, (energy - slowEnergy) * 4));
  return Math.min(1, Math.pow(full, 1.3) + 0.25 * lift * full);
}

/**
 * Efek visual kurs: kurs dasar + pergerakan kecil mengikuti frekuensi dominan
 * + lonjakan besar saat bagian lagu penuh bass (surge 0..1).
 */
export function rateFromAudio(baseRate: number, dominantHz: number, surge: number) {
  const small = Math.min(Math.max(dominantHz, 0), DOMINANT_CAP_HZ) * DOMINANT_COEFFICIENT;
  const big = baseRate * MAX_SWING_RATIO * Math.min(Math.max(surge, 0), 1);
  return baseRate + small + big;
}

/**
 * Membaca angka kurs dari teks. Menerima format Indonesia ("18.395,15"),
 * format titik desimal ("18395.15"), maupun angka polos ("18395").
 * Mengembalikan null jika tidak valid atau di luar rentang wajar.
 */
export function parseRate(text: string | null | undefined) {
  if (!text) return null;
  const raw = text.trim().replace(/\s/g, "");
  if (!/^\d[\d.,]*$/.test(raw)) return null;

  let normalized: string;
  if (raw.includes(",")) {
    normalized = raw.replace(/\./g, "").replace(",", ".");
  } else if (/^\d+\.\d{1,2}$/.test(raw)) {
    normalized = raw;
  } else {
    normalized = raw.replace(/\./g, "");
  }

  const value = Number(normalized);
  return Number.isFinite(value) && value >= 1 && value <= 1_000_000 ? value : null;
}

/** Kurs dasar saat website dibuka: parameter URL ?rate= jika ada, selain itu kurs default. */
export function loadBaseRate() {
  try {
    const fromUrl = parseRate(new URLSearchParams(window.location.search).get("rate"));
    if (fromUrl !== null) return fromUrl;
  } catch {
    /* abaikan */
  }
  return DEFAULT_USD_IDR;
}

/** Hapus kurs tersimpan dari versi sebelumnya agar selalu mulai dari default. */
export function clearLegacyStoredRate() {
  try {
    window.localStorage.removeItem("spectrum-idr:base-rate");
  } catch {
    /* abaikan */
  }
}

const idrFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatIdr(value: number) {
  return idrFormatter.format(value);
}

/** Membaca jumlah USD format Indonesia ("1.250,5"); 0 jika tidak valid. */
export function parseAmount(value: string) {
  const normalized = value.replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}
