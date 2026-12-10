/** Kurs default 1 USD dalam Rupiah (10 Desember 2026). */
export const DEFAULT_USD_IDR = 18395.15;

/**
 * Nilai kurs yang ditampilkan saat audio diputar: kurs default yang
 * "bergerak" mengikuti frekuensi dominan. Saat diam, kembali ke default.
 */
export function rateFromFrequency(dominantHz: number) {
  if (!Number.isFinite(dominantHz) || dominantHz <= 0) {
    return DEFAULT_USD_IDR;
  }
  return DEFAULT_USD_IDR + dominantHz * 0.5;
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
