import { useCallback, useRef, useState } from "react";
import { useAnimationLoop } from "@/hooks/use-animation-loop";
import { playBeep } from "@/lib/audio/beep";

export type RecordingPhase = "idle" | "countdown" | "recording" | "done";

const COUNTDOWN_MS = 3000;

interface TimedRecordingOptions {
  durationMs: number;
  /** Dipanggil setiap frame selama merekam, dengan waktu sejak rekaman dimulai. */
  onFrame: (elapsedMs: number, now: number) => void;
  onFinish: () => void;
}

/** Hitung mundur 3 detik, lalu merekam selama `durationMs` dengan bunyi penanda. */
export function useTimedRecording({ durationMs, onFrame, onFinish }: TimedRecordingOptions) {
  const [phase, setPhase] = useState<RecordingPhase>("idle");
  const [elapsed, setElapsed] = useState(0);
  // Ref dipakai di dalam loop supaya perubahan fase langsung terbaca di frame berikutnya.
  const phaseRef = useRef<RecordingPhase>("idle");
  const phaseStartRef = useRef(0);

  const changePhase = useCallback((next: RecordingPhase) => {
    phaseRef.current = next;
    phaseStartRef.current = performance.now();
    setElapsed(0);
    setPhase(next);
  }, []);

  const start = useCallback(() => changePhase("countdown"), [changePhase]);
  const reset = useCallback(() => changePhase("idle"), [changePhase]);

  useAnimationLoop(
    (now) => {
      const sincePhaseStart = now - phaseStartRef.current;

      if (phaseRef.current === "countdown") {
        if (sincePhaseStart < COUNTDOWN_MS) {
          setElapsed(sincePhaseStart);
          return;
        }
        playBeep("start");
        changePhase("recording");
        return;
      }

      if (phaseRef.current !== "recording") return;

      if (sincePhaseStart >= durationMs) {
        playBeep("stop");
        changePhase("done");
        onFinish();
        return;
      }

      setElapsed(sincePhaseStart);
      onFrame(sincePhaseStart, now);
    },
    phase === "countdown" || phase === "recording",
  );

  const countdown = Math.max(1, Math.ceil((COUNTDOWN_MS - elapsed) / 1000));

  return { phase, elapsed, countdown, start, reset };
}
