import { useEffect, useRef, useState } from "react";
import { Activity, AudioLines, BadgeDollarSign, Sparkles } from "lucide-react";
import AudioPlayer from "./components/AudioPlayer";
import AudioUploader from "./components/AudioUploader";
import ExchangeRateCard from "./components/ExchangeRateCard";
import ModeSelector from "./components/ModeSelector";
import SpectrumVisualizer from "./components/SpectrumVisualizer";
import { VisualizerMode, useAudioAnalyzer } from "./hooks/useAudioAnalyzer";

type LoadedAudio = {
  url: string;
  name: string;
};

export default function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audio, setAudio] = useState<LoadedAudio | null>(null);
  const [mode, setMode] = useState<VisualizerMode>("FULL");
  const [notice, setNotice] = useState("Pilih file audio atau masukkan link YouTube untuk memulai.");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const analyzer = useAudioAnalyzer(audioRef, audio?.url ?? null);

  useEffect(() => {
    return () => {
      if (audio?.url) {
        URL.revokeObjectURL(audio.url);
      }
    };
  }, [audio?.url]);

  const handleAudioReady = (file: File) => {
    setIsLoading(true);
    setError("");
    setNotice("");

    const nextUrl = URL.createObjectURL(file);
    setAudio((previous) => {
      if (previous?.url) {
        URL.revokeObjectURL(previous.url);
      }
      return { url: nextUrl, name: file.name };
    });

    window.setTimeout(() => setIsLoading(false), 280);
  };

  const handleYoutubeValidated = (url: string) => {
    setError("");
    setNotice(`Link YouTube valid: ${url}. Integrasi audio langsung membutuhkan backend proxy.`);
  };

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="absolute inset-0 subtle-grid opacity-35" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />

      <section className="relative mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-7xl flex-col justify-center gap-6">
        <div className="animate-fade-up">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100 shadow-neon">
            <Sparkles size={16} aria-hidden="true" />
            Experimental exchange-aware audio lab
          </div>
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-4xl font-semibold tracking-normal text-white sm:text-5xl lg:text-6xl">
                IDR Audio Spectrum
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                Visualisasi audio real-time dengan nuansa kurs USD/IDR
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm text-slate-300 sm:w-[25rem]">
              <div className="glass-panel rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2 text-cyan-200">
                  <Activity size={17} aria-hidden="true" />
                  Dominan
                </div>
                <div className="mt-2 text-2xl font-semibold text-white">
                  {Math.round(analyzer.dominantFrequency).toLocaleString("id-ID")} Hz
                </div>
              </div>
              <div className="glass-panel rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2 text-emerald-200">
                  <BadgeDollarSign size={17} aria-hidden="true" />
                  Kurs dummy
                </div>
                <div className="mt-2 text-2xl font-semibold text-white">16.250</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid animate-fade-up gap-5 [animation-delay:140ms] lg:grid-cols-[minmax(0,1.65fr)_minmax(21rem,0.85fr)]">
          <section className="glass-panel rounded-[2rem] p-4 shadow-neon sm:p-5 lg:p-6">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-2xl bg-cyan-300/12 text-cyan-200 ring-1 ring-cyan-300/25">
                  <AudioLines size={23} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">Sumber Audio</h2>
                  <p className="text-sm text-slate-400">MP3, WAV, FLAC, OGG, AAC</p>
                </div>
              </div>
              <ModeSelector activeMode={mode} onChange={setMode} />
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]">
              <AudioUploader
                isLoading={isLoading}
                notice={notice}
                error={error}
                onAudioReady={handleAudioReady}
                onError={setError}
                onYoutubeValidated={handleYoutubeValidated}
              />
              <div className="flex min-h-[29rem] flex-col gap-4">
                <SpectrumVisualizer
                  analyserRef={analyzer.analyserRef}
                  dominantFrequency={analyzer.dominantFrequency}
                  mode={mode}
                  isReady={Boolean(audio)}
                />
                <AudioPlayer
                  ref={audioRef}
                  source={audio?.url ?? ""}
                  fileName={audio?.name ?? ""}
                  isLoading={isLoading}
                  externalError={error}
                  onBeforePlay={analyzer.initialize}
                />
              </div>
            </div>
          </section>

          <aside className="grid gap-5">
            <ExchangeRateCard />
            <section className="glass-panel rounded-[1.75rem] p-5 shadow-violet">
              <h2 className="text-lg font-semibold text-white">Signal Notes</h2>
              <div className="mt-4 grid gap-3 text-sm text-slate-300">
                <div className="rounded-2xl border border-cyan-300/15 bg-white/[0.04] p-4">
                  Mode <span className="font-semibold text-cyan-200">{mode}</span> mengubah range analisis canvas secara langsung.
                </div>
                <div className="rounded-2xl border border-emerald-300/15 bg-white/[0.04] p-4">
                  AudioContext dibuat saat playback dimulai dan dibersihkan saat komponen dilepas.
                </div>
              </div>
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}
