"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArmStep } from "@/components/check/steps/arm-step";
import { FamilyStep } from "@/components/check/steps/family-step";
import { PermissionStep, type MediaAccess } from "@/components/check/steps/permission-step";
import { QualityStep } from "@/components/check/steps/quality-step";
import { SentenceStep, type SentenceResult } from "@/components/check/steps/sentence-step";
import { SmileStep } from "@/components/check/steps/smile-step";
import { SpeechStep } from "@/components/check/steps/speech-step";
import { TimeStep } from "@/components/check/steps/time-step";
import { StepProgress } from "@/components/check/step-progress";
import { Disclaimer } from "@/components/layout/disclaimer";
import { EmergencyCard } from "@/components/layout/emergency-card";
import { useActiveThresholds } from "@/hooks/use-active-thresholds";
import { saveCheckSession } from "@/lib/stroke/session-store";
import type {
  ArmResult,
  FamilyAnswers,
  LastKnownWell,
  PatakaResult,
  SmileResult,
  SpeechResult,
} from "@/lib/stroke/types";

const STEPS = [
  { id: "permission", label: "Izin perangkat" },
  { id: "quality", label: "Posisi wajah" },
  { id: "smile", label: "Cek senyum" },
  { id: "arm", label: "Cek lengan" },
  { id: "speech", label: "Cek bicara" },
  { id: "family", label: "Pertanyaan keluarga" },
  { id: "time", label: "Waktu" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

const CAMERA_STEPS: StepId[] = ["quality", "smile", "arm"];
const NO_CAMERA: SmileResult & ArmResult = { status: "skipped", note: "Kamera tidak dipakai." };

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

export function CheckWizard() {
  const router = useRouter();
  const thresholds = useActiveThresholds();
  const [stepId, setStepId] = useState<StepId>("permission");
  const [skipped, setSkipped] = useState<Set<StepId>>(new Set());
  const [media, setMedia] = useState<MediaAccess>({ video: null, audio: null });
  const [smile, setSmile] = useState<SmileResult>(NO_CAMERA);
  const [arm, setArm] = useState<ArmResult>(NO_CAMERA);
  const [sentence, setSentence] = useState<SentenceResult | null>(null);
  const [speech, setSpeech] = useState<SpeechResult | null>(null);
  const [family, setFamily] = useState<FamilyAnswers | null>(null);

  // Kamera dan mikrofon dimatikan saat halaman ditinggalkan.
  useEffect(() => {
    return () => {
      stopStream(media.video);
      stopStream(media.audio);
    };
  }, [media]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stepId, sentence]);

  const goTo = (next: StepId, skip: StepId[] = []) => {
    if (skip.length > 0) setSkipped((prev) => new Set([...prev, ...skip]));
    setStepId(next);
  };

  const skipCamera = () => {
    stopStream(media.video);
    setSmile(NO_CAMERA);
    setArm(NO_CAMERA);
    goTo("speech", CAMERA_STEPS);
  };

  const handleGranted = (access: MediaAccess) => {
    setMedia(access);
    if (access.video) goTo("quality");
    else goTo("speech", CAMERA_STEPS);
  };

  const handleArmDone = (result: ArmResult) => {
    setArm(result);
    stopStream(media.video);
    goTo("speech", result.status === "skipped" ? ["arm"] : []);
  };

  const handleSpeechDone = (answer: SentenceResult, pataka: PatakaResult) => {
    setSpeech({ ...answer, pataka });
    stopStream(media.audio);
    goTo("family");
  };

  const handleFinish = (lastKnownWell: LastKnownWell) => {
    if (!speech || !family) return;
    saveCheckSession({
      createdAt: new Date().toISOString(),
      smile,
      arm,
      speech,
      family,
      lastKnownWell,
    });
    router.push("/hasil");
  };

  const currentIndex = STEPS.findIndex((step) => step.id === stepId);

  return (
    <div className="flex-1 soft-gradient">
      <div className="container-page max-w-5xl space-y-5 py-5 sm:space-y-6 sm:py-10">
        <EmergencyCard />
        <StepProgress steps={STEPS} currentIndex={currentIndex} skipped={skipped} />

        {stepId === "permission" && (
          <PermissionStep onGranted={handleGranted} onSkip={() => goTo("speech", ["permission", ...CAMERA_STEPS])} />
        )}
        {stepId === "quality" && media.video && (
          <QualityStep stream={media.video} onPass={() => goTo("smile")} onSkipCamera={skipCamera} />
        )}
        {stepId === "smile" && media.video && (
          <SmileStep
            stream={media.video}
            thresholds={thresholds}
            onComplete={(result) => {
              setSmile(result);
              goTo("arm", result.status === "skipped" ? ["smile"] : []);
            }}
          />
        )}
        {stepId === "arm" && media.video && (
          <ArmStep stream={media.video} thresholds={thresholds} onComplete={handleArmDone} />
        )}
        {stepId === "speech" && !sentence && (
          <SentenceStep
            audio={media.audio}
            onAudioReady={(audio) => setMedia({ video: null, audio })}
            onComplete={(answer) => {
              setSentence(answer);
              if (answer.sentence === "tidak_bisa") {
                handleSpeechDone(answer, { status: "skipped", note: "Pasien tidak bisa bicara." });
              }
            }}
          />
        )}
        {stepId === "speech" && sentence && (
          <SpeechStep
            audio={media.audio}
            thresholds={thresholds}
            onAudioReady={(audio) => setMedia({ video: null, audio })}
            onComplete={(pataka) => handleSpeechDone(sentence, pataka)}
          />
        )}
        {stepId === "family" && (
          <FamilyStep
            onComplete={(answers) => {
              setFamily(answers);
              goTo("time");
            }}
          />
        )}
        {stepId === "time" && <TimeStep onComplete={handleFinish} />}
        <Disclaimer />
      </div>
    </div>
  );
}
