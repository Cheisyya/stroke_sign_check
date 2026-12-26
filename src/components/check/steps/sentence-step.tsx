"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, Mic, MicOff, RotateCcw } from "lucide-react";
import { ChoiceGroup } from "@/components/check/choice-group";
import { StepShell } from "@/components/check/step-shell";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useTimedRecording } from "@/hooks/use-timed-recording";
import { isStreamLive, mediaErrorMessage, requestMicrophone } from "@/lib/media-access";
import { NEW_ONSET_OPTIONS, SENTENCE_LABELS } from "@/lib/stroke/result-rules";
import type { NewOnsetAnswer, SentenceAnswer, SpeechResult } from "@/lib/stroke/types";

/** Tanpa huruf R supaya cadel sejak kecil tidak ikut terdengar sebagai pelo. */
const SENTENCE = "Ibu minum teh hangat pagi ini";

const RECORDING_MS = 6000;

const SENTENCE_OPTIONS = (Object.keys(SENTENCE_LABELS) as SentenceAnswer[]).map((value) => ({
  value,
  label: SENTENCE_LABELS[value],
}));

export type SentenceResult = Pick<SpeechResult, "sentence" | "isNewOnset">;

type SentenceStepProps = {
  audio: MediaStream | null;
  /** Dipanggil bila mikrofon baru diizinkan di langkah ini. */
  onAudioReady: (audio: MediaStream) => void;
  onComplete: (result: SentenceResult) => void;
};

export function SentenceStep({ audio, onAudioReady, onComplete }: SentenceStepProps) {
  const [sentence, setSentence] = useState<SentenceAnswer | null>(null);
  const [isNewOnset, setIsNewOnset] = useState<NewOnsetAnswer | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const needsOnset = sentence !== null && sentence !== "jelas";

  // Rekaman hanya ada di memori browser dan dibuang saat diganti atau halaman ditinggalkan.
  useEffect(() => {
    if (playbackUrl) return () => URL.revokeObjectURL(playbackUrl);
  }, [playbackUrl]);

  const recording = useTimedRecording({
    durationMs: RECORDING_MS,
    onFrame: () => {
      if (recorderRef.current?.state === "inactive") recorderRef.current.start();
    },
    onFinish: () => recorderRef.current?.stop(),
  });

  const startRecording = async () => {
    setMicError(null);
    setPlaybackUrl(null);
    setSentence(null);
    setIsNewOnset(null);
    setRequesting(true);
    try {
      const stream = isStreamLive(audio) ? audio : await requestMicrophone();
      if (stream !== audio) onAudioReady(stream);
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = ({ data }) => setPlaybackUrl(URL.createObjectURL(data));
      recorderRef.current = recorder;
      recording.start();
    } catch (error) {
      setMicError(mediaErrorMessage(error, "Mikrofon"));
    } finally {
      setRequesting(false);
    }
  };

  const isBusy = requesting || recording.phase === "countdown" || recording.phase === "recording";

  return (
    <StepShell
      title="Ucapkan kalimat ini"
      description="Rekam suara pasien, lalu dengarkan hasilnya. Kalau ada orang lain, minta mereka ikut menilai."
      footer={
        <>
          <Button variant="ghost" onClick={() => onComplete({ sentence: null, isNewOnset: null })} disabled={isBusy}>
            Lewati
          </Button>
          <Button
            onClick={() => onComplete({ sentence, isNewOnset: needsOnset ? isNewOnset : null })}
            disabled={isBusy || !sentence || (needsOnset && !isNewOnset)}
          >
            Lanjut
            <ArrowRight />
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
        <div className="grid min-h-44 place-items-center rounded-panel deep-gradient p-6 text-center text-white sm:min-h-64">
          <p className="text-title">“{SENTENCE}”</p>
        </div>
        <div className="space-y-6 self-center">
          <div className="space-y-3">
            {playbackUrl && <audio controls src={playbackUrl} aria-label="Rekaman kalimat" className="w-full" />}
            <Button variant={playbackUrl ? "secondary" : "primary"} onClick={startRecording} disabled={isBusy}>
              {requesting ? <Loader2 className="animate-spin" /> : playbackUrl ? <RotateCcw /> : <Mic />}
              {recording.phase === "countdown"
                ? `Mulai dalam ${recording.countdown}…`
                : recording.phase === "recording"
                  ? `Merekam, ${Math.ceil((RECORDING_MS - recording.elapsed) / 1000)} detik`
                  : playbackUrl
                    ? "Rekam ulang"
                    : "Mulai rekam 6 detik"}
            </Button>
            {micError && (
              <Notice tone="caution">
                <MicOff />
                <p>{micError}</p>
              </Notice>
            )}
          </div>
          <ChoiceGroup
            name="sentence"
            legend="Bagaimana bicaranya?"
            options={SENTENCE_OPTIONS}
            value={sentence}
            onChange={setSentence}
          />
          <p className="text-sm">Ragu apakah terdengar jelas? Pilih Pelo, lalu Tidak yakin.</p>
          {needsOnset && (
            <ChoiceGroup
              name="sentence-onset"
              legend="Apakah ini baru muncul?"
              options={NEW_ONSET_OPTIONS}
              value={isNewOnset}
              onChange={setIsNewOnset}
              columns={3}
            />
          )}
        </div>
      </div>
    </StepShell>
  );
}
