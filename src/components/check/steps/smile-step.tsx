"use client";

import { useRef, useState } from "react";
import { CameraView } from "@/components/check/camera-view";
import { FaceExample } from "@/components/check/illustrations";
import { MeasureSummary } from "@/components/check/measure-summary";
import { ModelStatus } from "@/components/check/model-status";
import { RecordingActions } from "@/components/check/recording-actions";
import { RecordingOverlay } from "@/components/check/recording-overlay";
import { StepShell } from "@/components/check/step-shell";
import { useLandmarker } from "@/hooks/use-landmarker";
import { useSingleFlight } from "@/hooks/use-single-flight";
import { useTimedRecording } from "@/hooks/use-timed-recording";
import { evaluateSmile, SMILE_PHASES } from "@/lib/stroke/face-metrics";
import type { Thresholds } from "@/lib/stroke/thresholds";
import type { FaceFrame, SmileResult } from "@/lib/stroke/types";
import { detectFace } from "@/lib/vision/vision-client";

const EXAMPLES = [
  { expression: "neutral", label: "Wajah diam", time: "0–3 detik" },
  { expression: "smile", label: "Senyum, gigi terlihat", time: "3–7 detik" },
  { expression: "closed", label: "Tutup mulut", time: "7–10 detik" },
] as const;

function instructionAt(elapsed: number) {
  if (elapsed < SMILE_PHASES.neutralEnd) return "Wajah diam, tatap kamera";
  if (elapsed < SMILE_PHASES.smileEnd) return "Senyum lebar, perlihatkan gigi";
  return "Tutup mulut, wajah rileks";
}

type SmileStepProps = {
  stream: MediaStream;
  thresholds: Thresholds;
  onComplete: (result: SmileResult) => void;
};

export function SmileStep({ stream, thresholds, onComplete }: SmileStepProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const framesRef = useRef<FaceFrame[]>([]);
  const faceStatus = useLandmarker("face");
  const detection = useSingleFlight();
  const [result, setResult] = useState<SmileResult | null>(null);

  const recording = useTimedRecording({
    durationMs: SMILE_PHASES.total,
    onFrame: (elapsed) => {
      const video = videoRef.current;
      if (!video) return;
      detection.run(async () => {
        const reading = await detectFace(video, elapsed);
        if (reading.frame) framesRef.current.push(reading.frame);
      });
    },
    onFinish: async () => {
      await detection.flush();
      setResult(evaluateSmile(framesRef.current, thresholds));
    },
  });

  const startRecording = () => {
    framesRef.current = [];
    setResult(null);
    recording.start();
  };

  const isBusy = recording.phase === "countdown" || recording.phase === "recording";

  return (
    <StepShell
      title="Minta pasien tersenyum"
      description="Ikuti petunjuk di layar selama 10 detik: diam, senyum lebar, lalu tutup mulut."
      footer={
        <RecordingActions
          hasResult={result !== null}
          isBusy={isBusy}
          isReady={faceStatus === "ready"}
          continueLabel="Lanjut"
          onSkip={() => onComplete({ status: "skipped" })}
          onRecord={startRecording}
          onContinue={() => result && onComplete(result)}
        />
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <CameraView stream={stream} videoRef={videoRef}>
          <ModelStatus status={faceStatus} />
          <RecordingOverlay
            phase={recording.phase}
            countdown={recording.countdown}
            elapsed={recording.elapsed}
            durationMs={SMILE_PHASES.total}
            instruction={instructionAt(recording.elapsed)}
          />
        </CameraView>

        <div className="space-y-4">
          <p className="font-medium text-ink">Contoh gerakan</p>
          <ol className="grid grid-cols-3 gap-3">
            {EXAMPLES.map((example) => (
              <li key={example.expression} className="text-center">
                <div className="mx-auto size-20">
                  <FaceExample expression={example.expression} />
                </div>
                <p className="mt-2 text-sm leading-snug font-medium text-ink">{example.label}</p>
                <p className="mt-0.5 text-[13px] text-body">{example.time}</p>
              </li>
            ))}
          </ol>
          {result && (
            <MeasureSummary
              status={result.status}
              note={result.note}
              metrics={[
                { label: "Kekompakan gerak", value: result.smm },
                { label: "Beda bentuk mulut", value: result.dms },
                { label: "Perbandingan gerak", value: result.ratio },
              ]}
            />
          )}
        </div>
      </div>
    </StepShell>
  );
}
