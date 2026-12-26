"use client";

import { useActionState, useState } from "react";
import { FileVideo, Loader2, Send } from "lucide-react";
import { addRecordingAction } from "@/app/portal/actions";
import { ChoiceGroup } from "@/components/check/choice-group";
import { ActionMessage, INITIAL_ACTION_STATE } from "@/components/portal/action-message";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Checkbox, OptionCard } from "@/components/ui/option-card";
import { Progress } from "@/components/ui/progress";
import { METRIC_FIELDS } from "@/lib/portal/metric-fields";
import type {
  AffectedPart,
  AgeGroup,
  NonStrokeKind,
  RecordingGroup,
  Severity,
} from "@/lib/portal/types";
import { DEFAULT_THRESHOLDS } from "@/lib/stroke/thresholds";
import { formatNumber } from "@/lib/utils";
import { DEFAULT_SEGMENTS, type VideoAnalysis, type VideoSegments } from "@/lib/vision/video-segments";

const GROUP_OPTIONS = [
  { value: "stroke", label: "Pasien stroke" },
  { value: "non_stroke", label: "Orang tanpa stroke" },
] as const;
const SEVERITY_OPTIONS = [
  { value: "ringan_sedang", label: "Ringan–sedang" },
  { value: "berat", label: "Berat" },
] as const;
const KIND_OPTIONS = [
  { value: "sehat", label: "Sehat" },
  { value: "mirip_stroke", label: "Mirip stroke" },
] as const;
const AGE_OPTIONS = [
  { value: "18-39", label: "18–39" },
  { value: "40-59", label: "40–59" },
  { value: "60+", label: "60+" },
] as const;
const AFFECTED_PARTS: AffectedPart[] = ["wajah", "lengan", "bicara"];

const SEGMENT_FIELDS: { key: keyof VideoSegments; label: string }[] = [
  { key: "smileStart", label: "Senyum" },
  { key: "armStart", label: "Lengan" },
  { key: "patakaStart", label: "Pa-ta-ka" },
];

function FormStep({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 border-t border-line pt-6 first-of-type:border-t-0 first-of-type:pt-0">
      <h2 className="text-subtitle">{title}</h2>
      {children}
    </section>
  );
}

export function RecordingForm() {
  const [state, formAction, submitting] = useActionState(addRecordingAction, INITIAL_ACTION_STATE);
  const [group, setGroup] = useState<RecordingGroup>("stroke");
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [affected, setAffected] = useState<AffectedPart[]>([]);
  const [kind, setKind] = useState<NonStrokeKind | null>(null);
  const [ageGroup, setAgeGroup] = useState<AgeGroup | null>(null);
  const [officer, setOfficer] = useState("");
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [segments, setSegments] = useState<VideoSegments>(DEFAULT_SEGMENTS);
  const [progress, setProgress] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalysis(null);
    setProgress(0);
    try {
      // Modul MediaPipe baru dimuat saat dibutuhkan.
      const { analyzeVideo } = await import("@/lib/vision/video-analysis");
      setAnalysis(await analyzeVideo(file, segments, DEFAULT_THRESHOLDS, setProgress));
    } catch (error) {
      setAnalysis({ ok: false, reason: (error as Error).message });
    } finally {
      setProgress(null);
    }
  };

  const toggleAffected = (part: AffectedPart) =>
    setAffected((prev) => (prev.includes(part) ? prev.filter((p) => p !== part) : [...prev, part]));

  const groupDetailsReady = group === "stroke" ? severity !== null && affected.length > 0 : kind !== null;
  const canSubmit = analysis?.ok && consent && ageGroup && groupDetailsReady && officer.trim().length >= 3;

  const payload = analysis?.ok
    ? JSON.stringify({
        group,
        severity: group === "stroke" ? severity : null,
        affected: group === "stroke" ? affected : [],
        nonStrokeKind: group === "non_stroke" ? kind : null,
        ageGroup,
        metrics: analysis.metrics,
        keypoints: analysis.keypoints,
        officer: officer.trim(),
        consent,
      })
    : "";

  return (
    <form action={formAction} className="space-y-9">
      <input type="hidden" name="payload" value={payload} />

      <FormStep title="1. Siapa yang direkam?">
        <ChoiceGroup name="group" legend="Kelompok" options={GROUP_OPTIONS} value={group} onChange={setGroup} />
        {group === "stroke" ? (
          <>
            <ChoiceGroup name="severity" legend="Tingkat gejala" options={SEVERITY_OPTIONS} value={severity} onChange={setSeverity} />
            <fieldset>
              <legend className="mb-3 font-medium text-ink">Bagian yang terganggu, boleh lebih dari satu</legend>
              <div className="grid grid-cols-3 gap-2">
                {AFFECTED_PARTS.map((part) => (
                  <OptionCard key={part} className="justify-center px-2 capitalize">
                    <input
                      type="checkbox"
                      checked={affected.includes(part)}
                      onChange={() => toggleAffected(part)}
                      className="sr-only"
                    />
                    {part}
                  </OptionCard>
                ))}
              </div>
            </fieldset>
          </>
        ) : (
          <ChoiceGroup name="kind" legend="Kondisi" options={KIND_OPTIONS} value={kind} onChange={setKind} />
        )}
        <ChoiceGroup name="age" legend="Usia" options={AGE_OPTIONS} value={ageGroup} onChange={setAgeGroup} columns={3} />
      </FormStep>

      <FormStep title="2. Olah videonya">
        <p className="leading-relaxed">
          Video diolah di browser ini dan tidak dikirim ke mana pun. Hanya angka hasilnya yang disimpan.
        </p>
        <div className="space-y-2">
          <Label htmlFor="video" className="sr-only">
            Pilih video pemeriksaan
          </Label>
          <Input
            id="video"
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="h-auto py-2.5 file:mr-3 file:rounded-full file:border-0 file:bg-brand-soft file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-brand-strong"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setAnalysis(null);
            }}
          />
        </div>
        <details className="text-[15px]">
          <summary className="w-fit cursor-pointer font-medium text-brand-strong">Atur detik mulai tiap gerakan</summary>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {SEGMENT_FIELDS.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key} className="font-medium text-body">
                  {field.label}
                </Label>
                <Input
                  id={field.key}
                  type="number"
                  min={0}
                  step={0.5}
                  value={segments[field.key]}
                  onChange={(event) => setSegments((prev) => ({ ...prev, [field.key]: Number(event.target.value) }))}
                />
              </div>
            ))}
          </div>
        </details>
        <Button type="button" variant="secondary" onClick={handleAnalyze} disabled={!file || progress !== null}>
          {progress !== null ? <Loader2 className="animate-spin" /> : <FileVideo />}
          Olah video
        </Button>
        {progress !== null && <Progress value={progress} />}

        {analysis && !analysis.ok && (
          <Notice tone="caution">
            <FileVideo />
            <p>{analysis.reason}</p>
          </Notice>
        )}
        {analysis?.ok && (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {METRIC_FIELDS.map(({ key, label }) => (
              <div key={key}>
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-lg font-semibold tabular-nums text-ink">{formatNumber(analysis.metrics[key])}</dd>
              </div>
            ))}
          </dl>
        )}
      </FormStep>

      <FormStep title="3. Simpan">
        <div className="space-y-2">
          <Label htmlFor="officer">Nama petugas</Label>
          <Input id="officer" value={officer} onChange={(event) => setOfficer(event.target.value)} required />
        </div>
        <OptionCard>
          <Checkbox checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          Izin tertulis sudah ditandatangani dan disimpan RSPON.
        </OptionCard>
        <ActionMessage state={state} />
        <Button type="submit" disabled={!canSubmit || submitting}>
          {submitting ? <Loader2 className="animate-spin" /> : <Send />}
          Simpan data
        </Button>
      </FormStep>
    </form>
  );
}
