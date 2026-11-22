import { RefObject, useCallback, useEffect, useRef, useState } from "react";

export type VisualizerMode = "BASS" | "MID" | "FULL" | "WAVE" | "MAKS";

type AudioGraph = {
  context: AudioContext;
  analyser: AnalyserNode;
  source: MediaElementAudioSourceNode;
};

export function useAudioAnalyzer(audioRef: RefObject<HTMLAudioElement | null>, audioSourceKey: string | null) {
  const graphRef = useRef<AudioGraph | null>(null);
  const animationRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const frequencyBufferRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const [dominantFrequency, setDominantFrequency] = useState(0);

  const stopDominantLoop = useCallback(() => {
    if (animationRef.current !== null) {
      window.cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startDominantLoop = useCallback(() => {
    stopDominantLoop();

    const tick = () => {
      const analyser = analyserRef.current;
      if (!analyser) {
        setDominantFrequency(0);
        animationRef.current = window.requestAnimationFrame(tick);
        return;
      }

      if (!frequencyBufferRef.current || frequencyBufferRef.current.length !== analyser.frequencyBinCount) {
        frequencyBufferRef.current = new Uint8Array(analyser.frequencyBinCount) as Uint8Array<ArrayBuffer>;
      }

      const buffer = frequencyBufferRef.current;
      analyser.getByteFrequencyData(buffer);

      let maxIndex = 0;
      let maxValue = 0;
      for (let i = 0; i < buffer.length; i += 1) {
        if (buffer[i] > maxValue) {
          maxValue = buffer[i];
          maxIndex = i;
        }
      }

      const nyquist = analyser.context.sampleRate / 2;
      const frequency = maxValue > 4 ? (maxIndex / buffer.length) * nyquist : 0;
      setDominantFrequency(frequency);
      animationRef.current = window.requestAnimationFrame(tick);
    };

    tick();
  }, [stopDominantLoop]);

  const initialize = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (graphRef.current) {
      if (graphRef.current.context.state === "suspended") {
        await graphRef.current.context.resume();
      }
      startDominantLoop();
      return;
    }

    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.82;

    // MediaElementSource hanya boleh dibuat sekali untuk satu elemen audio.
    const source = context.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(context.destination);

    graphRef.current = { context, analyser, source };
    analyserRef.current = analyser;
    frequencyBufferRef.current = new Uint8Array(analyser.frequencyBinCount) as Uint8Array<ArrayBuffer>;
    await context.resume();
    startDominantLoop();
  }, [audioRef, startDominantLoop]);

  useEffect(() => {
    setDominantFrequency(0);
  }, [audioSourceKey]);

  useEffect(() => {
    return () => {
      stopDominantLoop();
      const graph = graphRef.current;
      if (graph) {
        graph.source.disconnect();
        graph.analyser.disconnect();
        graph.context.close();
      }
      graphRef.current = null;
      analyserRef.current = null;
    };
  }, [stopDominantLoop]);

  return {
    analyserRef,
    dominantFrequency,
    initialize,
  };
}
