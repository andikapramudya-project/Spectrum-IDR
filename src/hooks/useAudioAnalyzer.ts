import { RefObject, useCallback, useEffect, useRef } from "react";

export type VisualizerMode = "BASS" | "MID" | "FULL" | "WAVE" | "MAKS";

type AudioGraph = {
  context: AudioContext;
  analyser: AnalyserNode;
  source: MediaElementAudioSourceNode;
};

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Menyiapkan AudioContext + AnalyserNode untuk elemen <audio>.
 * initialize() harus dipanggil dari aksi pengguna (klik/pilih file) agar
 * diizinkan oleh browser ponsel (iOS Safari, Chrome Android).
 */
export function useAudioAnalyzer(audioRef: RefObject<HTMLAudioElement | null>) {
  const graphRef = useRef<AudioGraph | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const initialize = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!graphRef.current) {
      const Ctor = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
      if (!Ctor) return;

      const context = new Ctor();
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.82;

      // MediaElementSource hanya boleh dibuat sekali untuk satu elemen audio.
      const source = context.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(context.destination);

      graphRef.current = { context, analyser, source };
      analyserRef.current = analyser;
    }

    if (graphRef.current.context.state === "suspended") {
      await graphRef.current.context.resume();
    }
  }, [audioRef]);

  useEffect(() => {
    return () => {
      const graph = graphRef.current;
      if (graph) {
        graph.source.disconnect();
        graph.analyser.disconnect();
        void graph.context.close();
      }
      graphRef.current = null;
      analyserRef.current = null;
    };
  }, []);

  return { analyserRef, initialize };
}
