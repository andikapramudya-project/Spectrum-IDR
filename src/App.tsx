import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Plus, Share2 } from "lucide-react";
import PlaybackBar from "./components/PlaybackBar";
import SourceDrawer, { Status } from "./components/SourceDrawer";
import SpectrumChart from "./components/SpectrumChart";
import { VisualizerMode, useAudioAnalyzer } from "./hooks/useAudioAnalyzer";
import { DEFAULT_USD_IDR, clearLegacyStoredRate, formatIdr, loadBaseRate, parseAmount, parseRate, rateFromAudio } from "./lib/exchangeRate";

const MODES: VisualizerMode[] = ["BASS", "MID", "FULL", "WAVE", "MAKS"];
const SITE_URL = "https://andikapramudya-project.github.io/Spectrum-IDR/";
const FOLLOW_URL = "https://github.com/andikapramudya-project";
const DETAIL_URL = "https://www.google.com/finance/quote/USD-IDR";

const ZONE_LABELS: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Pontianak": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

/** Tanggal dan jam saat website dibuka, dalam zona waktu pengunjung (mis. "10 Des, 20.41 WITA"). */
function formatOpenedAt(date: Date) {
  const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(date);
  const time = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(date);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const label =
    ZONE_LABELS[zone] ??
    new Intl.DateTimeFormat("id-ID", { timeZoneName: "short" })
      .formatToParts(date)
      .find((part) => part.type === "timeZoneName")?.value ??
    "UTC";
  return `${day}, ${time} ${label}`;
}

export default function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { analyserRef, initialize } = useAudioAnalyzer(audioRef);

  const [src, setSrc] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [mode, setMode] = useState<VisualizerMode>("FULL");
  const [invert, setInvert] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [metrics, setMetrics] = useState({ dominantHz: 0, surge: 0 });
  const [openedAt] = useState(() => formatOpenedAt(new Date()));
  const [amount, setAmount] = useState("1");
  const [baseRate, setBaseRate] = useState(loadBaseRate);
  const [idrDraft, setIdrDraft] = useState<string | null>(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [toast, setToast] = useState("");
  const [status, setStatus] = useState<Status>({
    type: "info",
    text: "Pilih file audio untuk memulai visualisasi.",
  });

  const rate = isPlaying ? rateFromAudio(baseRate, metrics.dominantHz, metrics.surge) : baseRate;
  const rateText = formatIdr(rate);
  const converted = useMemo(() => formatIdr(parseAmount(amount) * rate), [amount, rate]);

  useEffect(() => {
    clearLegacyStoredRate();
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src);
    };
  }, [src]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await initialize();
      await audio.play();
    } catch {
      setStatus({ type: "error", text: "Audio gagal diputar. Ketuk tombol putar sekali lagi atau pilih file lain." });
    }
  }, [initialize]);

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    setTitle(file.name.replace(/\.[^.]+$/, ""));
    setCurrentTime(0);
    setDuration(0);
    setStatus({ type: "ok", text: `File dimuat: ${file.name}` });
    setDrawerOpen(false);
    const audio = audioRef.current;
    if (audio) {
      audio.src = url;
      void play();
    }
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!src || !audio) {
      setDrawerOpen(true);
      return;
    }
    if (audio.paused) void play();
    else audio.pause();
  };

  const handleIdrChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.,]/g, "");
    setIdrDraft(cleaned);
    const typed = parseRate(cleaned);
    const usd = parseAmount(amount);
    // Nilai yang diketik adalah hasil untuk jumlah USD saat ini, jadi kurs dasar = nilai / jumlah USD.
    if (typed !== null && usd > 0) setBaseRate(typed / usd);
  };

  const share = async () => {
    const data = { title: "Spectrum-IDR", text: "Visualisasi spektrum audio bergaya kurs USD/IDR", url: SITE_URL };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(data.url);
        setToast("Tautan disalin");
      }
    } catch {
      /* dibatalkan pengguna */
    }
  };

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <main className="shell">
      <header className="brand">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width={36} height={36} />
        <span>Spectrum-IDR</span>
      </header>

      <section className="card rate-card" aria-label="Kurs USD ke IDR">
        <div className="card-head">
          <p className="subtitle">1 Dolar Amerika Serikat sama dengan</p>
          <div className="card-actions">
            <button type="button" className="share-btn" onClick={share} aria-label="Bagikan proyek ini">
              <Share2 size={20} />
            </button>
            <a className="follow-btn" href={FOLLOW_URL} target="_blank" rel="noopener noreferrer">
              <Plus size={20} strokeWidth={2.4} aria-hidden="true" />
              Ikuti
            </a>
          </div>
        </div>
        <h1 className="big-value">
          <span className="big-number">{rateText}</span> <span className="big-unit">Rupiah Indonesia</span>
        </h1>

        <p className="meta">
          {openedAt}<span className="dot">·</span>Dari Morningstar
          <span className="dot">·</span>
          <button type="button" className="link-btn" onClick={() => setShowDisclaimer((v) => !v)} aria-expanded={showDisclaimer}>
            Pernyataan penyangkalan
          </button>
        </p>
        {showDisclaimer && (
          <p className="disclaimer">
            Tampilan ini hanya demo visual. Kurs dasar default 1 USD = {formatIdr(DEFAULT_USD_IDR)} IDR (10 Des 2026) diisi
            manual, bukan data pasar langsung. Ketik angka di kolom Rupiah (atau buka dengan ?rate=18400,25) untuk
            menyesuaikannya dengan kondisi terkini; kurs kembali ke default saat halaman dibuka ulang. Saat audio diputar, angkanya naik mengikuti energi lagu, terutama bass,
            sebagai efek visual.
          </p>
        )}

        <div className="tabs" role="tablist" aria-label="Mode visualisasi">
          {MODES.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={mode === item}
              className={`tab${mode === item ? " is-active" : ""}`}
              onClick={() => setMode(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <SpectrumChart
          analyserRef={analyserRef}
          mode={mode}
          isPlaying={isPlaying}
          invert={invert}
          liveValue={rateText}
          liveCaption={title || "Rupiah Indonesia"}
          onMetrics={setMetrics}
        />

        <div className="converter">
          <div className="conv-row">
            <input
              className="conv-num"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ""))}
              aria-label="Jumlah Dolar Amerika Serikat"
            />
            <div className="conv-select">Dolar Amerika Serikat</div>
          </div>
          <div className="conv-row">
            <input
              className="conv-num"
              type="text"
              inputMode="decimal"
              value={idrDraft ?? converted}
              onFocus={() => setIdrDraft(converted)}
              onChange={(e) => handleIdrChange(e.target.value)}
              onBlur={() => setIdrDraft(null)}
              aria-label="Hasil dalam Rupiah (ketik untuk mengatur kurs)"
            />
            <div className="conv-select">Rupiah Indonesia</div>
          </div>
        </div>

        <a className="analysis-btn" href={DETAIL_URL} target="_blank" rel="noopener noreferrer">
          Analisis USD/IDR <ChevronRight size={22} aria-hidden="true" />
        </a>
      </section>

      <PlaybackBar
        isPlaying={isPlaying}
        hasAudio={Boolean(src)}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        onMenu={() => setDrawerOpen(true)}
        onToggle={togglePlay}
        onSeek={(time) => {
          if (audioRef.current) audioRef.current.currentTime = time;
          setCurrentTime(time);
        }}
        onVolume={setVolume}
      />

      <SourceDrawer
        open={drawerOpen}
        invert={invert}
        status={status}
        onClose={closeDrawer}
        onInvertChange={setInvert}
        onFile={handleFile}
        onStatus={setStatus}
      />

      <audio
        ref={audioRef}
        preload="metadata"
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => {
          setIsPlaying(false);
          setMetrics({ dominantHz: 0, surge: 0 });
        }}
        onEnded={() => setIsPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onError={() => src && setStatus({ type: "error", text: "Audio gagal dibaca. Pastikan file tidak rusak." })}
      />

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
