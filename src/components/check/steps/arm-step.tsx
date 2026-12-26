"use client";

import { useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { CameraView } from "@/components/check/camera-view";
import { ArmsExample } from "@/components/check/illustrations";
import { MeasureSummary } from "@/components/check/measure-summary";
import { ModelStatus } from "@/components/check/model-status";
import { RecordingActions } from "@/components/check/recording-actions";
import { RecordingOverlay } from "@/components/check/recording-overlay";
import { StepShell } from "@/components/check/step-shell";
import { useAnimationLoop } from "@/hooks/use-animation-loop";
import { useLandmarker } from "@/hooks/use-landmarker";
import { useSingleFlight } from "@/hooks/use-single-flight";
import { useTimedRecording } from "@/hooks/use-timed-recording";
import { ARM_TEST_DURATION_MS, evaluateArms } from "@/lib/stroke/arm-metrics";
import type { Thresholds } from "@/lib/stroke/thresholds";
import type { ArmResult, PoseFrame } from "@/lib/stroke/types";
import { detectPose } from "@/lib/vision/vision-client";
import { cn } from "@/lib/utils";

type ArmStepProps = {
  stream: MediaStream;
  thresholds: Thresholds;
  onComplete: (result: ArmResult) => void;
};

export function ArmStep({ stream, thresholds, onComplete }: ArmStepProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const framesRef = useRef<PoseFrame[]>([]);
  const poseStatus = useLandmarker("pose");
  const detection = useSingleFlight();
  const [armsVisible, setArmsVisible] = useState(false);
  const [result, setResult] = useState<ArmResult | null>(null);

  const recording = useTimedRecording({
    durationMs: ARM_TEST_DURATION_MS,
    onFrame: (elapsed) => {
      const video = videoRef.current;
      if (!video) return;
      detection.run(async () => {
        const frame = await detectPose(video, elapsed);
        if (frame) framesRef.current.push(frame);
      });
    },
    onFinish: async () => {
      await detection.flush();
      setResult(evaluateArms(framesRef.current, thresholds));
    },
  });

  const isBusy = recording.phase === "countdown" || recording.phase === "recording";

  // Sebelum merekam, cek apakah bahu sampai pergelangan sudah masuk bingkai.
  useAnimationLoop((now) => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    detection.run(async () => {
      const visible = (await detectPose(video, now)) !== null;
      setArmsVisible((prev) => (prev === visible ? prev : visible));
    });
  }, poseStatus === "ready" && !isBusy && !result);

  const startRecording = () => {
    framesRef.current = [];
    setResult(null);
    recording.start();
  };

  return (
    <StepShell
      title="Minta pasien mengangkat lengan"
      description="Tahan 10 detik dengan mata tertutup. Bunyi tinggi tanda mulai, bunyi rendah tanda selesai."
      footer={
        <RecordingActions
          hasResult={result !== null}
          isBusy={isBusy}
          isReady={poseStatus === "ready"}
          continueLabel="Lanjut"
          onSkip={() => onComplete({ status: "skipped" })}
          onRecord={startRecording}
          onContinue={() => result && onComplete(result)}
        />
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <CameraView stream={stream} videoRef={videoRef} guide="body">
          <ModelStatus status={poseStatus} />
          <RecordingOverlay
            phase={recording.phase}
            countdown={recording.countdown}
            elapsed={recording.elapsed}
            durationMs={ARM_TEST_DURATION_MS}
            instruction="Tahan lengan, mata tetap tertutup"
          />
        </CameraView>

        <div className="space-y-4">
          <div>
            <div className="h-32 w-44">
              <ArmsExample />
            </div>
            <ol className="mt-4 list-decimal space-y-1.5 pl-5">
              <li>Mundur sampai bahu dan tangan terlihat.</li>
              <li>Luruskan kedua lengan ke depan, telapak ke atas.</li>
              <li>Tutup mata setelah hitungan mundur.</li>
            </ol>
          </div>
          {!result && poseStatus === "ready" && (
            <p
              className={cn(
                "flex items-center gap-2.5 font-medium",
                armsVisible ? "text-brand-strong" : "text-muted",
              )}
            >
              <CheckCircle2 className={cn("size-4", !armsVisible && "opacity-40")} />
              {armsVisible ? "Bahu dan tangan sudah terlihat" : "Bahu dan tangan belum terlihat"}
            </p>
          )}
          {result && (
            <MeasureSummary
              status={result.status}
              note={result.note}
              metrics={[{ label: "Selisih turun", value: result.drift }]}
            />
          )}
        </div>
      </div>
    </StepShell>
  );
}
