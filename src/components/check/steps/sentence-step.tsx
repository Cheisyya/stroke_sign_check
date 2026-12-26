"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ChoiceGroup } from "@/components/check/choice-group";
import { StepShell } from "@/components/check/step-shell";
import { Button } from "@/components/ui/button";
import { NEW_ONSET_OPTIONS, SENTENCE_LABELS } from "@/lib/stroke/result-rules";
import type { NewOnsetAnswer, SentenceAnswer, SpeechResult } from "@/lib/stroke/types";

/** Tanpa huruf R supaya cadel sejak kecil tidak ikut terdengar sebagai pelo. */
const SENTENCE = "Ibu minum teh hangat pagi ini";

const SENTENCE_OPTIONS = (Object.keys(SENTENCE_LABELS) as SentenceAnswer[]).map((value) => ({
  value,
  label: SENTENCE_LABELS[value],
}));

export type SentenceResult = Pick<SpeechResult, "sentence" | "isNewOnset">;

type SentenceStepProps = { onComplete: (result: SentenceResult) => void };

export function SentenceStep({ onComplete }: SentenceStepProps) {
  const [sentence, setSentence] = useState<SentenceAnswer | null>(null);
  const [isNewOnset, setIsNewOnset] = useState<NewOnsetAnswer | null>(null);
  const needsOnset = sentence !== null && sentence !== "jelas";

  return (
    <StepShell
      title="Minta pasien mengulang kalimat"
      description="Bacakan kalimat ini, minta pasien mengulanginya, lalu dengarkan baik-baik."
      footer={
        <>
          <Button variant="ghost" onClick={() => onComplete({ sentence: null, isNewOnset: null })}>
            Lewati
          </Button>
          <Button
            onClick={() => onComplete({ sentence, isNewOnset: needsOnset ? isNewOnset : null })}
            disabled={!sentence || (needsOnset && !isNewOnset)}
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
          <ChoiceGroup
            name="sentence"
            legend="Bagaimana bicaranya?"
            options={SENTENCE_OPTIONS}
            value={sentence}
            onChange={setSentence}
          />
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
