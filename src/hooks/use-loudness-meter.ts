import { useEffect, useRef, useState } from "react";
import { rmsToDecibel } from "@/lib/stroke/speech-metrics";

const FFT_SIZE = 1024;

/**
 * Membaca keras-pelan suara mikrofon dalam desibel di setiap frame. Suara
 * dihitung di perangkat dan tidak pernah direkam atau dikirim.
 */
export function useLoudnessMeter(stream: MediaStream | null, onSample?: (db: number) => void) {
  const [level, setLevel] = useState(-100);
  const onSampleRef = useRef(onSample);

  useEffect(() => {
    onSampleRef.current = onSample;
  });

  useEffect(() => {
    if (!stream) return;

    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = FFT_SIZE;
    context.createMediaStreamSource(stream).connect(analyser);

    const buffer = new Float32Array(FFT_SIZE);
    let frameId = 0;

    const tick = () => {
      analyser.getFloatTimeDomainData(buffer);
      const db = rmsToDecibel(buffer);
      setLevel(db);
      onSampleRef.current?.(db);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      void context.close();
    };
  }, [stream]);

  return level;
}
