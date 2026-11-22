import { forwardRef, useEffect, useMemo, useRef, useState, type ForwardedRef } from "react";
import { Loader2, Pause, Play, Volume2 } from "lucide-react";

type AudioPlayerProps = {
  source: string;
  fileName: string;
  isLoading: boolean;
  externalError: string;
  onBeforePlay: () => Promise<void>;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function mergeRefs<T>(...refs: Array<ForwardedRef<T>>) {
  return (value: T) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") {
        ref(value);
      } else if (ref) {
        ref.current = value;
      }
    });
  };
}

const AudioPlayer = forwardRef<HTMLAudioElement, AudioPlayerProps>(
  ({ source, fileName, isLoading, externalError, onBeforePlay }, forwardedRef) => {
    const localRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [volume, setVolume] = useState(0.82);
    const [playerError, setPlayerError] = useState("");

    const emptyState = !source;
    const statusText = useMemo(() => {
      if (isLoading) {
        return "Memproses audio...";
      }
      if (playerError || externalError) {
        return playerError || externalError;
      }
      if (emptyState) {
        return "Belum ada audio dimuat";
      }
      return fileName;
    }, [emptyState, externalError, fileName, isLoading, playerError]);

    useEffect(() => {
      const audio = localRef.current;
      if (!audio) {
        return;
      }
      audio.volume = volume;
    }, [volume]);

    useEffect(() => {
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setPlayerError("");
    }, [source]);

    const togglePlay = async () => {
      const audio = localRef.current;
      if (!audio || emptyState) {
        return;
      }

      try {
        if (audio.paused) {
          await onBeforePlay();
          await audio.play();
          setIsPlaying(true);
        } else {
          audio.pause();
          setIsPlaying(false);
        }
      } catch {
        setPlayerError("Audio gagal diputar. Coba pilih file lain atau izinkan playback di browser.");
      }
    };

    const handleProgress = (value: string) => {
      const next = Number(value);
      const audio = localRef.current;
      if (!audio) {
        return;
      }
      audio.currentTime = next;
      setCurrentTime(next);
    };

    return (
      <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-4">
        <audio
          ref={mergeRefs(localRef, forwardedRef)}
          src={source}
          preload="metadata"
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={() => source && setPlayerError("Audio gagal dimuat. Pastikan file tidak rusak.")}
        />

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              title={isPlaying ? "Pause" : "Play"}
              onClick={togglePlay}
              disabled={emptyState || isLoading}
              className="grid size-12 shrink-0 place-items-center rounded-2xl bg-cyan-300 text-slate-950 shadow-neon transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              {isLoading ? <Loader2 className="animate-spin" size={21} aria-hidden="true" /> : isPlaying ? <Pause size={22} aria-hidden="true" /> : <Play size={22} aria-hidden="true" />}
            </button>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white">{statusText}</div>
              <div className="mt-1 text-xs text-slate-500">{formatTime(currentTime)} / {formatTime(duration)}</div>
            </div>
          </div>

          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            disabled={emptyState}
            onChange={(event) => handleProgress(event.target.value)}
            aria-label="Progress audio"
            className="h-2 w-full disabled:opacity-40"
          />

          <div className="flex items-center gap-3">
            <Volume2 size={18} className="text-slate-400" aria-hidden="true" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="Volume"
              className="w-full"
            />
            <span className="w-10 text-right text-xs text-slate-400">{Math.round(volume * 100)}%</span>
          </div>
        </div>
      </div>
    );
  },
);

AudioPlayer.displayName = "AudioPlayer";

export default AudioPlayer;
