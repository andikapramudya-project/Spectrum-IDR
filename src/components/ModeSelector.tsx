import { BarChart3, Gauge, Radio, ScanLine, Waves } from "lucide-react";
import { VisualizerMode } from "../hooks/useAudioAnalyzer";

type ModeSelectorProps = {
  activeMode: VisualizerMode;
  onChange: (mode: VisualizerMode) => void;
};

const modes: Array<{ value: VisualizerMode; label: string; title: string; icon: typeof BarChart3 }> = [
  { value: "BASS", label: "BASS", title: "Fokus frekuensi rendah", icon: Gauge },
  { value: "MID", label: "MID", title: "Fokus frekuensi menengah", icon: Radio },
  { value: "FULL", label: "FULL", title: "Tampilkan semua range", icon: BarChart3 },
  { value: "WAVE", label: "WAVE", title: "Tampilkan waveform", icon: Waves },
  { value: "MAKS", label: "MAKS", title: "Tampilkan peak maksimum", icon: ScanLine },
];

export default function ModeSelector({ activeMode, onChange }: ModeSelectorProps) {
  return (
    <div className="grid grid-cols-5 gap-2 rounded-2xl border border-white/10 bg-black/20 p-1.5">
      {modes.map(({ value, label, title, icon: Icon }) => {
        const isActive = activeMode === value;
        return (
          <button
            key={value}
            type="button"
            title={title}
            aria-pressed={isActive}
            onClick={() => onChange(value)}
            className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition sm:px-3 ${
              isActive
                ? "bg-cyan-300 text-slate-950 shadow-neon"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon size={15} aria-hidden="true" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
