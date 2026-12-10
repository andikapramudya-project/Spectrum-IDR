import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Share2 } from "lucide-react";
import PlaybackBar from "./components/PlaybackBar";
import SourceDrawer, { Status } from "./components/SourceDrawer";
import SpectrumChart from "./components/SpectrumChart";
import { VisualizerMode, useAudioAnalyzer } from "./hooks/useAudioAnalyzer";
import { DEFAULT_USD_IDR, formatIdr, parseAmount, rateFromFrequency } from "./lib/exchangeRate";

const MODES: VisualizerMode[] = ["BASS", "MID", "FULL", "WAVE", "MAKS"];
const REPO_URL = "https://github.com/andikapramudya-project/Spectrum-IDR";
const DETAIL_URL = "https://www.google.com/finance/quote/USD-IDR";

const dateFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" });
const timeFormatter = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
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
  const [dominantHz, setDominantHz] = useState(0);
  const [amount, setAmount] = useState("1");
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [toast, setToast] = useState("");
  const [status, setStatus] = useState<Status>({
    type: "info",
    text: "Pilih file audio untuk memulai visualisasi.",
  });

  const now = useClock();
  const rate = isPlaying ? rateFromFrequency(dominantHz) : DEFAULT_USD_IDR;
  const rateText = formatIdr(rate);
  const converted = useMemo(() => formatIdr(parseAmount(amount) * rate), [amount, rate]);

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

  const share = async () => {
    const data = { title: "Spectrum-IDR", text: "Visualisasi spektrum audio bergaya kurs USD/IDR", url: window.location.href };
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
      <section className="card rate-card">
        <div className="card-actions">
          <button type="button" className="icon-btn" onClick={share} aria-label="Bagikan">
            <Share2 size={20} />
          </button>
          <a className="pill-btn" href={REPO_URL} target="_blank" rel="noopener noreferrer">
            Ikuti
          </a>
        </div>

        <div className="card-grid">
          <div className="card-left">
            <p className="subtitle">1 Dolar Amerika Serikat sama dengan</p>
            <h1 className="big-value">
              <span className="big-number">{rateText}</span> Rupiah Indonesia
            </h1>
            <p className="meta">
              <span>{dateFormatter.format(now)}</span>
              <span className="dot">·</span>
              <span>{timeFormatter.format(now)}</span>
              <span className="dot">·</span>
              <span>Kurs default</span>
              <span className="dot">·</span>
              <button type="button" className="link-btn" onClick={() => setShowDisclaimer((v) => !v)} aria-expanded={showDisclaimer}>
                Penafian
              </button>
            </p>
            {showDisclaimer && (
              <p className="disclaimer">
                Kurs default 1 USD = {formatIdr(DEFAULT_USD_IDR)} IDR (10 Des 2026). Saat audio diputar, angka bergerak
                mengikuti frekuensi dominan sebagai efek visual, bukan kurs pasar.
              </p>
            )}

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
                <div className="conv-select">
                  <span>Dollar Amerika Serikat</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </div>
              </div>
              <div className="conv-row">
                <output className="conv-num" aria-label="Hasil dalam Rupiah">
                  {converted}
                </output>
                <div className="conv-select">
                  <span>Rupiah Indonesia</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          <div className="card-right">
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
              onDominantChange={setDominantHz}
            />
          </div>
        </div>

        <a className="detail-link" href={DETAIL_URL} target="_blank" rel="noopener noreferrer">
          Selengkapnya tentang USD/IDR <ChevronRight size={18} aria-hidden="true" />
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
          setDominantHz(0);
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
