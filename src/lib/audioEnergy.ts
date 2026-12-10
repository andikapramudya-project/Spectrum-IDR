/** Rata-rata amplitudo (0..1) pada rentang frekuensi tertentu. */
function bandAverage(freq: Uint8Array, nyquist: number, fromHz: number, toHz: number) {
  const binHz = nyquist / freq.length;
  const start = Math.max(1, Math.floor(fromHz / binHz));
  const end = Math.min(freq.length, Math.max(start + 1, Math.ceil(toHz / binHz)));
  let sum = 0;
  for (let i = start; i < end; i += 1) sum += freq[i];
  return sum / ((end - start) * 255);
}

/**
 * Skor energi lagu 0..1 dari spektrum. Bass dan sub-bass diberi bobot terbesar
 * dan dipertajam (pangkat 1,3) sehingga lagu bass-heavy atau remix menghasilkan
 * skor jauh lebih tinggi daripada lagu akustik.
 */
export function computeEnergy(freq: Uint8Array, nyquist: number) {
  const sub = bandAverage(freq, nyquist, 20, 90);
  const bass = bandAverage(freq, nyquist, 90, 250);
  const mid = bandAverage(freq, nyquist, 250, 4000);

  const lowEnd = Math.pow(0.5 * sub + 0.5 * bass, 1.3);
  return Math.min(1, 0.7 * lowEnd + 0.3 * mid);
}

/** Frekuensi dominan (Hz) dari spektrum; 0 jika hampir hening. Mengabaikan DC. */
export function dominantFrequency(freq: Uint8Array, nyquist: number) {
  let maxIndex = 0;
  let maxValue = 0;
  for (let i = 2; i < freq.length; i += 1) {
    if (freq[i] > maxValue) {
      maxValue = freq[i];
      maxIndex = i;
    }
  }
  return maxValue > 4 ? (maxIndex / freq.length) * nyquist : 0;
}
