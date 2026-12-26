import type { RecordingPhase } from "@/hooks/use-timed-recording";

type RecordingOverlayProps = {
  phase: RecordingPhase;
  countdown: number;
  elapsed: number;
  durationMs: number;
  instruction: string;
};

export function RecordingOverlay({ phase, countdown, elapsed, durationMs, instruction }: RecordingOverlayProps) {
  if (phase === "countdown") {
    return (
      <div className="absolute inset-0 grid place-items-center bg-brand-strong/80">
        <span className="text-8xl font-semibold text-white">{countdown}</span>
      </div>
    );
  }

  if (phase !== "recording") return null;

  const secondsLeft = Math.ceil((durationMs - elapsed) / 1000);

  return (
    <>
      <p className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink">
        <span className="size-2.5 rounded-full bg-lime" />
        Merekam, {secondsLeft} detik
      </p>
      <p className="absolute inset-x-3 bottom-4 rounded-2xl bg-white px-4 py-2.5 text-center font-semibold sm:text-lg text-ink">
        {instruction}
      </p>
      <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/40">
        <div className="h-full bg-lime" style={{ width: `${(elapsed / durationMs) * 100}%` }} />
      </div>
    </>
  );
}
