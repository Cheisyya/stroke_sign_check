"use client";

import { useRef, useState } from "react";
import { ArrowRight, Loader2, Mic, MicOff, RotateCcw } from "lucide-react";
import { MeasureSummary } from "@/components/check/measure-summary";
import { StepShell } from "@/components/check/step-shell";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useLoudnessMeter } from "@/hooks/use-loudness-meter";
import { useTimedRecording } from "@/hooks/use-timed-recording";
import { isStreamLive, mediaErrorMessage, requestMicrophone } from "@/lib/media-access";
import { evaluatePataka, PATAKA_DURATION_MS } from "@/lib/stroke/speech-metrics";
import type { Thresholds } from "@/lib/stroke/thresholds";
import type { LoudnessSample, PatakaResult, SpeechResult } from "@/lib/stroke/types";

const METER_FLOOR_DB = -70;
const SKIPPED: PatakaResult = { status: "skipped", note: "Rekaman suara dilewati." };

type SpeechStepProps = {
  audio: MediaStream | null;
  thresholds: Thresholds;
  /** Dipanggil bila mikrofon baru diizinkan di langkah ini. */
  onAudioReady: (audio: MediaStream) => void;
  onComplete: (result: SpeechResult) => void;
};

export function SpeechStep({ audio, thresholds, onAudioReady, onComplete }: SpeechStepProps) {
  const [pataka, setPataka] = useState<PatakaResult | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const latestDbRef = useRef(-100);
  const samplesRef = useRef<LoudnessSample[]>([]);
  const level = useLoudnessMeter(audio, (db) => {
    latestDbRef.current = db;
  });

  const recording = useTimedRecording({
    durationMs: PATAKA_DURATION_MS,
    onFrame: (elapsed) => samplesRef.current.push({ t: elapsed, db: latestDbRef.current }),
    onFinish: () => setPataka(evaluatePataka(samplesRef.current, thresholds)),
  });

  const startRecording = async () => {
    setMicError(null);
    if (!isStreamLive(audio)) {
      setRequesting(true);
      try {
        onAudioReady(await requestMicrophone());
      } catch (error) {
        setMicError(mediaErrorMessage(error, "Mikrofon"));
        return;
      } finally {
        setRequesting(false);
      }
    }
    samplesRef.current = [];
    setPataka(null);
    recording.start();
  };

  const isBusy = requesting || recording.phase === "countdown" || recording.phase === "recording";
  const meterPercent = Math.min(100, Math.max(0, ((level - METER_FLOOR_DB) / -METER_FLOOR_DB) * 100));

  return (
    <StepShell
      title="Ucapkan “pa-ta-ka”"
      description="Minta pasien mengulanginya secepat dan sejelas mungkin selama 5 detik, di ruangan yang tenang."
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => onComplete({ isNewOnset: null, pataka: SKIPPED })}
            disabled={isBusy}
            className={pataka ? "invisible max-sm:hidden" : undefined}
          >
            Lewati
          </Button>
          <Button
            onClick={() => pataka && onComplete({ isNewOnset: null, pataka })}
            disabled={!pataka || isBusy}
          >
            Lanjut
            <ArrowRight />
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
        <div className="grid min-h-44 place-items-center rounded-panel deep-gradient p-6 text-center text-white sm:min-h-64">
          <div>
            <p className="text-display font-semibold tracking-tight">pa-ta-ka</p>
            <p className="mt-2 text-lead">pa-ta-ka, pa-ta-ka, pa-ta-ka…</p>
          </div>
        </div>
        <div className="space-y-4 self-center">
          <div className="rounded-2xl bg-canvas p-4">
            <div className="flex items-center justify-between text-[15px]">
              <span className="flex items-center gap-2 font-medium text-ink">
                <Mic className="size-4 text-brand-strong" />
                Suara
              </span>
              {recording.phase === "countdown" && (
                <span className="font-semibold text-brand-strong">Mulai dalam {recording.countdown}…</span>
              )}
              {recording.phase === "recording" && (
                <span className="font-semibold text-brand-strong">
                  Merekam, {Math.ceil((PATAKA_DURATION_MS - recording.elapsed) / 1000)} detik
                </span>
              )}
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-75"
                style={{ width: `${meterPercent}%` }}
              />
            </div>
          </div>
          {pataka ? (
            <>
              <MeasureSummary
                status={pataka.status}
                note={pataka.note}
                metrics={[
                  { label: "Jumlah pa-ta-ka", value: pataka.repetitions },
                  { label: "Suku kata per detik", value: pataka.ratePerSecond },
                  { label: "Jeda tidak rata", value: pataka.irregularity, unit: "%" },
                ]}
              />
              <Button variant="secondary" onClick={startRecording}>
                <RotateCcw />
                Rekam ulang
              </Button>
            </>
          ) : (
            <Button onClick={startRecording} disabled={isBusy}>
              {requesting ? <Loader2 className="animate-spin" /> : <Mic />}
              Mulai rekam 5 detik
            </Button>
          )}
          {micError && (
            <Notice tone="caution">
              <MicOff />
              <p>{micError}</p>
            </Notice>
          )}
        </div>
      </div>
    </StepShell>
  );
}
