"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ChoiceGroup } from "@/components/check/choice-group";
import { StepShell } from "@/components/check/step-shell";
import { Button } from "@/components/ui/button";
import { FAMILY_QUESTIONS } from "@/lib/stroke/result-rules";
import { FAMILY_QUESTION_KEYS, type FamilyAnswers, type FamilyQuestionKey } from "@/lib/stroke/types";

const YES_NO_OPTIONS = [
  { value: "ya", label: "Ya" },
  { value: "tidak", label: "Tidak" },
] as const;

const EMPTY_ANSWERS: FamilyAnswers = {
  face: null,
  speech: null,
  numbness: null,
  vision: null,
  headache: null,
};

type FamilyStepProps = { onComplete: (answers: FamilyAnswers) => void };

export function FamilyStep({ onComplete }: FamilyStepProps) {
  const [answers, setAnswers] = useState<FamilyAnswers>(EMPTY_ANSWERS);
  const allAnswered = FAMILY_QUESTION_KEYS.every((key) => answers[key] !== null);

  const setAnswer = (key: FamilyQuestionKey, value: "ya" | "tidak") =>
    setAnswers((prev) => ({ ...prev, [key]: value === "ya" }));

  const toChoice = (answer: boolean | null) => (answer === null ? null : answer ? "ya" : "tidak");

  return (
    <StepShell
      title="Apa yang Anda lihat?"
      description="Jawab sesuai keluhan yang muncul tiba-tiba. Jawaban Anda selalu diutamakan."
      footer={
        <Button className="sm:ml-auto" onClick={() => onComplete(answers)} disabled={!allAnswered}>
          Lanjut
          <ArrowRight />
        </Button>
      }
    >
      <ol className="divide-y divide-line">
        {FAMILY_QUESTION_KEYS.map((key) => (
          <li key={key} className="py-5 first:pt-0 last:pb-0">
            <ChoiceGroup
              name={`family-${key}`}
              legend={FAMILY_QUESTIONS[key].question}
              inline
              options={YES_NO_OPTIONS}
              value={toChoice(answers[key])}
              onChange={(value) => setAnswer(key, value)}
            />
          </li>
        ))}
      </ol>
    </StepShell>
  );
}
