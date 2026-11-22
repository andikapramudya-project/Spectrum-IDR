import { useEffect, useState } from "react";
import { ArrowRightLeft, RefreshCw } from "lucide-react";
import { ExchangeRate, fetchExchangeRate, formatIdr } from "../lib/exchangeRate";

export default function ExchangeRateCard() {
  const [rate, setRate] = useState<ExchangeRate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadRate = async () => {
      setIsLoading(true);
      const result = await fetchExchangeRate();
      if (!isMounted) {
        return;
      }
      setRate(result);
      setError(result.isFallback ? "Menggunakan data dummy sementara." : "");
      setIsLoading(false);
    };

    loadRate();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="glass-panel rounded-[1.75rem] p-5 shadow-violet">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">1 Dolar Amerika Serikat sama dengan</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-normal text-white">{formatIdr(rate?.value ?? 16250)}</h2>
          <p className="mt-2 text-sm text-slate-400">Rupiah Indonesia</p>
        </div>
        <div className="grid size-12 place-items-center rounded-2xl bg-emerald-300/12 text-emerald-200 ring-1 ring-emerald-300/25">
          {isLoading ? <RefreshCw className="animate-spin" size={21} aria-hidden="true" /> : <ArrowRightLeft size={21} aria-hidden="true" />}
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        <label className="grid gap-2 text-sm text-slate-300">
          Mata uang asal
          <select className="h-11 rounded-2xl border border-slate-600/40 bg-slate-950/55 px-3 text-white">
            <option>Dollar Amerika Serikat</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm text-slate-300">
          Mata uang tujuan
          <select className="h-11 rounded-2xl border border-slate-600/40 bg-slate-950/55 px-3 text-white">
            <option>Rupiah Indonesia</option>
          </select>
        </label>
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-300">
        <p>Update: {rate?.updatedAt ?? "Memuat..."}</p>
        <p className="mt-1 text-cyan-200">Data kurs dapat dihubungkan ke API eksternal</p>
        {error && <p className="mt-2 text-amber-200">{error}</p>}
      </div>
    </section>
  );
}
