"use client";

import { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { CameraView } from "@/components/check/camera-view";
import { ModelStatus } from "@/components/check/model-status";
import { StepShell } from "@/components/check/step-shell";
import { Button } from "@/components/ui/button";
import { useAnimationLoop } from "@/hooks/use-animation-loop";
import { useLandmarker } from "@/hooks/use-landmarker";
import { useSingleFlight } from "@/hooks/use-single-flight";
import { isHeadStraight } from "@/lib/stroke/head-pose";
import { measureBrightness, MIN_BRIGHTNESS } from "@/lib/vision/brightness";
import type { FaceReading } from "@/lib/vision/landmarkers";
import { detectFace } from "@/lib/vision/vision-client";

const STABLE_DURATION_MS = 1500;
const BRIGHTNESS_INTERVAL_MS = 500;

interface QualityChecks {
  oneFace: boolean;
  brightEnough: boolean;
  headStraight: boolean;
}

type QualityStepProps = {
  stream: MediaStream;
  onPass: () => void;
  onSkipCamera: () => void;
};

export function QualityStep({ stream, onPass, onSkipCamera }: QualityStepProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const faceStatus = useLandmarker("face");
  const detection = useSingleFlight();
  const [checks, setChecks] = useState<QualityChecks>({
    oneFace: false,
    brightEnough: false,
    headStraight: false,
  });
  const [passed, setPassed] = useState(false);
  const goodSinceRef = useRef<number | null>(null);
  const brightnessRef = useRef({ value: 255, measuredAt: 0 });

  const evaluateFrame = (reading: FaceReading, now: number) => {
    const next: QualityChecks = {
      oneFace: reading.faceCount === 1,
      brightEnough: brightnessRef.current.value >= MIN_BRIGHTNESS,
      headStraight: reading.headPose !== null && isHeadStraight(reading.headPose),
    };
    setChecks((prev) =>
      prev.oneFace === next.oneFace &&
      prev.brightEnough === next.brightEnough &&
      prev.headStraight === next.headStraight
        ? prev
        : next,
    );

    const allGood = next.oneFace && next.brightEnough && next.headStraight;
    if (!allGood) {
      goodSinceRef.current = null;
      return;
    }
    goodSinceRef.current ??= now;
    if (now - goodSinceRef.current >= STABLE_DURATION_MS) setPassed(true);
  };

  useAnimationLoop((now) => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;

    if (now - brightnessRef.current.measuredAt > BRIGHTNESS_INTERVAL_MS) {
      brightnessRef.current = { value: measureBrightness(video), measuredAt: now };
    }
    detection.run(() => detectFace(video, now).then((reading) => evaluateFrame(reading, performance.now())));
  }, faceStatus === "ready" && !passed);

  const items = [
    { ok: checks.oneFace, label: "Satu wajah terlihat", hint: "Hanya pasien yang ada di layar." },
    { ok: checks.brightEnough, label: "Cahaya cukup", hint: "Hadapkan wajah ke arah cahaya." },
    { ok: checks.headStraight, label: "Kepala lurus", hint: "Tidak menoleh, menunduk, atau miring." },
  ];

  return (
    <StepShell
      title="Atur posisi wajah"
      description="Letakkan wajah pasien di dalam garis. Posisi yang lurus membuat hasil lebih tepat."
      footer={
        <>
          <Button variant="ghost" onClick={onSkipCamera}>
            Lewati kamera
          </Button>
          <Button onClick={onPass} disabled={!passed}>
            Lanjut
            <ArrowRight />
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <CameraView stream={stream} videoRef={videoRef}>
          <ModelStatus status={faceStatus} />
        </CameraView>
        <ul className="space-y-4 lg:self-center">
          {items.map((item) => (
            <li key={item.label} className="flex gap-3.5">
              {item.ok ? (
                <CheckCircle2 className="size-5 shrink-0 text-brand-strong" />
              ) : (
                <Circle className="size-5 shrink-0 text-muted" />
              )}
              <div>
                <p className="font-semibold text-ink">{item.label}</p>
                <p className="mt-0.5">{item.hint}</p>
              </div>
            </li>
          ))}
          {passed && (
            <li className="font-medium text-brand-strong">
              Posisi sudah pas. Silakan lanjut.
            </li>
          )}
        </ul>
      </div>
    </StepShell>
  );
}
