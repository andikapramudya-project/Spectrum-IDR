import { RefObject, useEffect, useRef } from "react";
import { VisualizerMode } from "../hooks/useAudioAnalyzer";

type SpectrumVisualizerProps = {
  analyserRef: RefObject<AnalyserNode | null>;
  dominantFrequency: number;
  mode: VisualizerMode;
  isReady: boolean;
};

function getRange(mode: VisualizerMode, binCount: number) {
  if (mode === "BASS") {
    return { start: 0, end: Math.max(12, Math.floor(binCount * 0.1)) };
  }
  if (mode === "MID") {
    return { start: Math.floor(binCount * 0.1), end: Math.floor(binCount * 0.46) };
  }
  return { start: 0, end: binCount };
}

function drawEmpty(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.clearRect(0, 0, width, height);
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "rgba(34, 211, 238, 0.13)");
  gradient.addColorStop(0.52, "rgba(168, 85, 247, 0.1)");
  gradient.addColorStop(1, "rgba(16, 185, 129, 0.08)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i += 1) {
    const y = (height / 5) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

export default function SpectrumVisualizer({ analyserRef, dominantFrequency, mode, isReady }: SpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return undefined;
    }

    let frameId = 0;
    const frequencyData = new Uint8Array(1024) as Uint8Array<ArrayBuffer>;
    const timeData = new Uint8Array(2048) as Uint8Array<ArrayBuffer>;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawLabels = (width: number, height: number) => {
      ctx.fillStyle = "rgba(226, 232, 240, 0.66)";
      ctx.font = "12px Inter, system-ui, sans-serif";
      const labels = ["0 Hz", "5k", "10k", "20k"];
      labels.forEach((label, index) => {
        const x = index === 0 ? 12 : (width / 3) * index - 16;
        ctx.fillText(label, x, height - 14);
      });
    };

    const drawWaveform = (width: number, height: number, analyser: AnalyserNode) => {
      analyser.getByteTimeDomainData(timeData);
      ctx.lineWidth = 3;
      const line = ctx.createLinearGradient(0, 0, width, 0);
      line.addColorStop(0, "#22d3ee");
      line.addColorStop(0.5, "#a78bfa");
      line.addColorStop(1, "#34d399");
      ctx.strokeStyle = line;
      ctx.beginPath();
      const slice = width / timeData.length;
      for (let i = 0; i < timeData.length; i += 1) {
        const value = timeData[i] / 128;
        const y = (value * height) / 2;
        const x = i * slice;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };

    const drawSpectrum = (width: number, height: number, analyser: AnalyserNode) => {
      analyser.getByteFrequencyData(frequencyData);
      const { start, end } = getRange(mode, frequencyData.length);
      const slice = frequencyData.slice(start, end);
      const barCount = Math.min(slice.length, mode === "MAKS" ? 96 : 140);
      const step = Math.max(1, Math.floor(slice.length / barCount));
      const barWidth = width / barCount;

      for (let i = 0; i < barCount; i += 1) {
        let value = 0;
        for (let j = 0; j < step; j += 1) {
          value = Math.max(value, slice[i * step + j] ?? 0);
        }

        const normalized = value / 255;
        const peakBoost = mode === "MAKS" ? Math.pow(normalized, 0.72) : normalized;
        const barHeight = Math.max(3, peakBoost * (height - 46));
        const x = i * barWidth;
        const y = height - barHeight - 28;
        const hue = 184 + normalized * 92;

        const gradient = ctx.createLinearGradient(0, y, 0, height);
        gradient.addColorStop(0, `hsla(${hue}, 92%, 70%, 0.98)`);
        gradient.addColorStop(0.7, "rgba(99, 102, 241, 0.62)");
        gradient.addColorStop(1, "rgba(16, 185, 129, 0.08)");
        ctx.fillStyle = gradient;
        ctx.shadowBlur = 12 + normalized * 20;
        ctx.shadowColor = `hsla(${hue}, 95%, 58%, 0.5)`;
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y, Math.max(2, barWidth - 3), barHeight, 8);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const render = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      drawEmpty(ctx, width, height);

      const analyser = analyserRef.current;
      if (analyser && isReady) {
        if (mode === "WAVE") {
          drawWaveform(width, height, analyser);
        } else {
          drawSpectrum(width, height, analyser);
        }
      } else {
        ctx.fillStyle = "rgba(226, 232, 240, 0.78)";
        ctx.font = "500 14px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Pilih file audio atau masukkan link YouTube untuk memulai.", width / 2, height / 2);
        ctx.textAlign = "start";
      }

      drawLabels(width, height);
      frameId = window.requestAnimationFrame(render);
    };

    resize();
    window.addEventListener("resize", resize);
    render();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, [analyserRef, isReady, mode]);

  return (
    <div className="relative min-h-[20rem] flex-1 overflow-hidden rounded-[1.5rem] border border-cyan-300/15 bg-slate-950/55">
      <div className="absolute left-4 top-4 z-10 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs font-medium text-cyan-100 backdrop-blur">
        Frekuensi Dominan {Math.round(dominantFrequency).toLocaleString("id-ID")} Hz
      </div>
      <canvas ref={canvasRef} className="h-full min-h-[20rem] w-full" aria-label="Audio spectrum visualizer" />
    </div>
  );
}
