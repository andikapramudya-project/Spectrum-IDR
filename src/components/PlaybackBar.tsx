import type { CSSProperties } from "react";
import { Menu, Pause, Play } from "lucide-react";

type PlaybackBarProps = {
  isPlaying: boolean;
  hasAudio: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  onMenu: () => void;
  onToggle: () => void;
  onSeek: (time: number) => void;
  onVolume: (volume: number) => void;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function PlaybackBar({
  isPlaying,
  hasAudio,
  currentTime,
  duration,
  volume,
  onMenu,
  onToggle,
  onSeek,
  onVolume,
}: PlaybackBarProps) {
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section className="playback card">
      <button type="button" className="icon-btn" onClick={onMenu} aria-label="Buka menu sumber audio">
        <Menu size={22} />
      </button>

      <button
        type="button"
        className="play-btn"
        onClick={onToggle}
        aria-label={isPlaying ? "Jeda" : hasAudio ? "Putar" : "Pilih audio"}
      >
        {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
      </button>

      <div className="playback-main">
        <input
          type="range"
          className="progress"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(currentTime, duration || 0)}
          onChange={(e) => onSeek(Number(e.target.value))}
          disabled={!hasAudio || !duration}
          aria-label="Posisi pemutaran"
          style={{ "--progress": `${progress}%` } as CSSProperties}
        />
        <div className="time-row">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
        <div className="vol-row">
          <label htmlFor="volume">Vol</label>
          <input
            id="volume"
            type="range"
            className="volume"
            min={0}
            max={100}
            value={Math.round(volume * 100)}
            onChange={(e) => onVolume(Number(e.target.value) / 100)}
            style={{ "--progress": `${volume * 100}%` } as CSSProperties}
          />
        </div>
      </div>
    </section>
  );
}
