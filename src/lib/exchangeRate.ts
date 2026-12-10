/** Kurs default 1 USD dalam Rupiah (10 Desember 2026). */
export const DEFAULT_USD_IDR = 18395.15;

/** Kenaikan maksimum sebagai rasio kurs dasar saat energi lagu penuh (≈ +6.000 dari 18.395). */
export const MAX_SWING_RATIO = 0.33;

const STORAGE_KEY = "spectrum-idr:base-rate";

/**
 * Efek visual: kurs naik dari kurs dasar mengikuti energi lagu (0..1),
 * terutama bass. Lagu tenang naik sedikit, lagu bass tinggi atau remix naik jauh.
 */
export function rateFromEnergy(baseRate: number, energy: number) {
  if (!Number.isFinite(energy) || energy <= 0) {
    return baseRate;
  }
  return baseRate * (1 + Math.min(1, energy) * MAX_SWING_RATIO);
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

/** Kurs dasar awal: parameter URL ?rate= lebih diutamakan, lalu localStorage, lalu default. */
export function loadBaseRate() {
  try {
    const fromUrl = parseRate(new URLSearchParams(window.location.search).get("rate"));
    if (fromUrl !== null) return fromUrl;
    const fromStorage = parseRate(window.localStorage.getItem(STORAGE_KEY));
    if (fromStorage !== null) return fromStorage;
  } catch {
    /* penyimpanan tidak tersedia (mode privat, dll.) */
  }
  return DEFAULT_USD_IDR;
}

export function saveBaseRate(value: number) {
  try {
    if (value === DEFAULT_USD_IDR) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, String(value));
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

export function parseAmount(value: string) {
  const normalized = value.replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}
