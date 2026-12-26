"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ChoiceGroup } from "@/components/check/choice-group";
import { StepShell } from "@/components/check/step-shell";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { LastKnownWell } from "@/lib/stroke/types";

const TIME_OPTIONS = [
  { value: "now", label: "Kurang dari 1 jam lalu" },
  { value: "custom", label: "Pilih jam" },
  { value: "unknown", label: "Tidak tahu" },
] as const;

type TimeChoice = (typeof TIME_OPTIONS)[number]["value"];

function toLocalInputValue(date: Date) {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

type TimeStepProps = { onComplete: (value: LastKnownWell) => void };

export function TimeStep({ onComplete }: TimeStepProps) {
  const [choice, setChoice] = useState<TimeChoice | null>(null);
  const [customTime, setCustomTime] = useState(() => toLocalInputValue(new Date()));

  const handleFinish = () => {
    if (choice === "unknown") return onComplete({ kind: "unknown" });
    // "Kurang dari 1 jam" dicatat sebagai 30 menit lalu, cukup untuk waktu berjalan.
    const time = choice === "now" ? new Date(Date.now() - 30 * 60_000) : new Date(customTime);
    onComplete({ kind: "time", iso: time.toISOString() });
  };

  const isCustomValid = choice !== "custom" || (customTime && new Date(customTime) <= new Date());

  return (
    <StepShell
      title="Kapan pasien terakhir terlihat sehat?"
      description="Dokter membutuhkan waktu ini karena pengobatan stroke dibatasi sekitar 4,5 jam."
      footer={
        <Button className="sm:ml-auto" onClick={handleFinish} disabled={!choice || !isCustomValid}>
          Lihat hasil
          <ArrowRight />
        </Button>
      }
    >
      <div className="space-y-5">
        <ChoiceGroup
          name="last-known-well"
          legend="Pilih yang paling sesuai"
          options={TIME_OPTIONS}
          value={choice}
          onChange={setChoice}
          columns={3}
        />
        {choice === "custom" && (
          <div className="max-w-xs space-y-2">
            <Label htmlFor="last-known-well-time">Tanggal dan jam</Label>
            <Input
              id="last-known-well-time"
              type="datetime-local"
              value={customTime}
              max={toLocalInputValue(new Date())}
              onChange={(event) => setCustomTime(event.target.value)}
            />
          </div>
        )}
      </div>
    </StepShell>
  );
}
