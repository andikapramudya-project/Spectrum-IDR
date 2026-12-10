import { RefObject, useEffect, useRef, useState } from "react";
import { VisualizerMode } from "../hooks/useAudioAnalyzer";
import { computeEnergy, dominantFrequency } from "../lib/audioEnergy";
import { surgeFromEnergy } from "../lib/exchangeRate";

type SpectrumChartProps = {
  analyserRef: RefObject<AnalyserNode | null>;
  mode: VisualizerMode;
  isPlaying: boolean;
  invert: boolean;
  liveValue: string;
  liveCaption: string;
  onMetrics: (metrics: { dominantHz: number; surge: number }) => void;
};

const LINE = "#81c995";
const GRID = "rgba(255, 255, 255, 0.07)";
const HUD_INTERVAL_MS = 60;

const RANGES: Record<Exclude<VisualizerMode, "WAVE">, [number, number]> = {
  BASS: [0, 500],
  MID: [500, 4500],
  FULL: [0, 20000],
  MAKS: [0, 20000],
};

function formatHz(hz: number) {
  if (hz <= 0) return "0 Hz";
  if (hz >= 1000) {
    const k = hz / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1).replace(".", ",")}k`;
  }
  return `${Math.round(hz)}`;
}

function xLabels(mode: VisualizerMode, sampleRate: number) {
  if (mode === "WAVE") {
    const ms = (2048 / sampleRate) * 1000;
    return [0, 0.25, 0.5, 0.75, 1].map((f) => `${Math.round(ms * f)} ms`);
  }
  const [lo, rawHi] = RANGES[mode];
  const hi = Math.min(rawHi, sampleRate / 2);
  return [0, 0.25, 0.5, 0.75, 1].map((f, i) => {
    const hz = lo + (hi - lo) * f;
    const label = formatHz(hz);
    return i === 0 && lo === 0 ? "0 Hz" : label;
  });
}

function yLabels(mode: VisualizerMode, top: number) {
  if (mode === "WAVE") return ["+1", "+0,5", "0", "-0,5", "-1"];
  return [1, 0.75, 0.5, 0.25, 0].map((f) => String(Math.round(top * f)));
}

export default function SpectrumChart({
  analyserRef,
  mode,
  isPlaying,
  invert,
  liveValue,
  liveCaption,
  onMetrics,
}: SpectrumChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [top, setTop] = useState(100);
  const [sampleRate, setSampleRate] = useState(44100);
  const onMetricsRef = useRef(onMetrics);
  onMetricsRef.current = onMetrics;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return undefined;

    let frameId = 0;
    let width = 0;
    let height = 0;
    let smoothTop = 100;
    let lastHud = 0;
    let energy = 0;
    let slowEnergy = 0;
    let lastFrame = 0;
    let peaks: Float32Array | null = null;
    let freq: Uint8Array<ArrayBuffer> | null = null;
    let wave: Uint8Array<ArrayBuffer> | null = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGrid = () => {
      ctx.strokeStyle = GRID;
      ctx.lineWidth = 1;
      [0.25, 0.5, 0.75].forEach((f) => {
        const y = Math.round(height * f) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      });
    };

    const withInvert = (draw: () => void) => {
      ctx.save();
      if (invert) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      draw();
      ctx.restore();
    };

    const strokeAndFill = (points: Array<[number, number]>) => {
      if (points.length < 2) return;
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "rgba(129, 201, 149, 0.22)");
      gradient.addColorStop(1, "rgba(129, 201, 149, 0)");

      ctx.beginPath();
      ctx.moveTo(points[0][0], height);
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(points[points.length - 1][0], height);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.beginPath();
      points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.stroke();
    };

    const drawIdle = () => {
      ctx.clearRect(0, 0, width, height);
      drawGrid();
      const y = height * 0.85;
      withInvert(() => {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.strokeStyle = "rgba(129, 201, 149, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(6, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = LINE;
        ctx.fill();
      });
    };

    const observer = new ResizeObserver(() => {
      resize();
      if (!isPlaying) drawIdle();
    });
    observer.observe(canvas);
    resize();


    const drawFrame = (now: number) => {
      frameId = window.requestAnimationFrame(drawFrame);
      const analyser = analyserRef.current;
      if (!analyser || width === 0) return;

      const bins = analyser.frequencyBinCount;
      if (!freq || freq.length !== bins) {
        freq = new Uint8Array(bins) as Uint8Array<ArrayBuffer>;
        wave = new Uint8Array(analyser.fftSize) as Uint8Array<ArrayBuffer>;
        peaks = new Float32Array(bins);
      }
      analyser.getByteFrequencyData(freq);

      const rate = analyser.context.sampleRate;
      const nyquist = rate / 2;

      // Energi lagu (bass diutamakan): naik cepat saat kick, turun perlahan.
      const target = computeEnergy(freq, nyquist);
      energy += (target - energy) * (target > energy ? 0.4 : 0.05);
      // Rata-rata jangka panjang (± 8 detik) sebagai pembanding "bobot" lagu.
      const dt = lastFrame ? Math.min(0.2, (now - lastFrame) / 1000) : 0;
      lastFrame = now;
      slowEnergy += (energy - slowEnergy) * (1 - Math.exp(-dt / 8));
      const dominant = dominantFrequency(freq, nyquist);

      ctx.clearRect(0, 0, width, height);
      drawGrid();

      if (mode === "WAVE") {
        analyser.getByteTimeDomainData(wave!);
        const step = Math.max(1, Math.floor(wave!.length / width));
        const points: Array<[number, number]> = [];
        for (let i = 0; i < wave!.length; i += step) {
          const v = (wave![i] - 128) / 128;
          points.push([(i / (wave!.length - 1)) * width, height / 2 - v * height * 0.44]);
        }
        withInvert(() => {
          ctx.beginPath();
          points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
          ctx.strokeStyle = LINE;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      } else {
        const [lo, hi] = RANGES[mode];
        const start = Math.max(0, Math.floor((lo / nyquist) * bins));
        const end = Math.min(bins, Math.max(start + 8, Math.ceil((Math.min(hi, nyquist) / nyquist) * bins)));
        const count = end - start;
        const columns = Math.max(2, Math.min(count, Math.floor(width / 2)));

        const values: number[] = [];
        let frameMax = 0;
        for (let c = 0; c < columns; c += 1) {
          const a = start + Math.floor((c / columns) * count);
          const b = Math.max(a + 1, start + Math.floor(((c + 1) / columns) * count));
          let v = 0;
          for (let i = a; i < b; i += 1) v = Math.max(v, freq[i]);
          values.push(v);
          frameMax = Math.max(frameMax, v);
        }

        const target = Math.min(255, Math.max(32, frameMax * 1.08));
        smoothTop += (target - smoothTop) * (target > smoothTop ? 0.25 : 0.04);

        const toPoint = (v: number, c: number): [number, number] => [
          (c / (columns - 1)) * width,
          height - Math.min(1, v / smoothTop) * height * 0.92,
        ];

        withInvert(() => {
          if (mode === "MAKS" && peaks) {
            const peakPoints: Array<[number, number]> = [];
            for (let c = 0; c < columns; c += 1) {
              const idx = start + c;
              peaks[idx] = Math.max(values[c], (peaks[idx] ?? 0) - 0.6);
              peakPoints.push(toPoint(peaks[idx], c));
            }
            ctx.beginPath();
            peakPoints.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
            ctx.strokeStyle = "rgba(253, 214, 99, 0.85)";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          strokeAndFill(values.map(toPoint));
        });
      }

      if (now - lastHud > HUD_INTERVAL_MS) {
        lastHud = now;
        setTop(Math.round(smoothTop));
        setSampleRate(rate);
        onMetricsRef.current({ dominantHz: dominant, surge: surgeFromEnergy(energy, slowEnergy) });
      }
    };

    if (isPlaying) {
      frameId = window.requestAnimationFrame(drawFrame);
    } else {
      drawIdle();
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [analyserRef, mode, isPlaying, invert]);

  const xs = xLabels(mode, sampleRate);
  const ys = yLabels(mode, top);

  const xsShown = invert ? [...xs].reverse() : xs;
  const last = xsShown.length - 1;

  return (
    <div className="chart">
      <div className="chart-y" aria-hidden="true">
        {ys.map((label, i) => (
          <span key={i}>{label}</span>
        ))}
      </div>
      <div className="chart-plot">
        <div className="chart-live" aria-live="off">
          <div className="chart-live-value">{liveValue}</div>
          <div className="chart-live-caption">{liveCaption}</div>
        </div>
        <canvas ref={canvasRef} className="chart-canvas" aria-label="Visualisasi spektrum audio" role="img" />
      </div>
      <div className="chart-x" aria-hidden="true">
        {xsShown.map((label, i) => (
          <span
            key={i}
            className="chart-tick"
            style={{ left: `${(i / last) * 100}%`, ["--shift" as string]: `${-(i / last) * 100}%` }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
