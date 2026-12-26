import { AlertTriangle, CheckCircle2, HelpCircle, MinusCircle } from "lucide-react";
import { SENTENCE_LABELS } from "@/lib/stroke/result-rules";
import type { CheckSession, MeasureStatus, SpeechResult } from "@/lib/stroke/types";
import { cn, formatNumber } from "@/lib/utils";

const STATUS_VIEW: Record<MeasureStatus, { icon: typeof CheckCircle2; text: string; className: string }> = {
  normal: { icon: CheckCircle2, text: "Tidak ada tanda", className: "text-brand-strong" },
  flagged: { icon: AlertTriangle, text: "Ada tanda", className: "text-danger" },
  inconclusive: { icon: HelpCircle, text: "Belum bisa dinilai", className: "text-ink" },
  skipped: { icon: MinusCircle, text: "Dilewati", className: "text-muted" },
};

function Row({ title, status, detail }: { title: string; status: MeasureStatus; detail?: string }) {
  const view = STATUS_VIEW[status];
  const Icon = view.icon;
  return (
    <li className="flex items-start justify-between gap-4 py-4">
      <div>
        <p className="font-medium text-ink">{title}</p>
        {detail && <p className="mt-0.5 text-sm text-muted">{detail}</p>}
      </div>
      <span className={cn("flex shrink-0 items-center gap-1.5 text-sm font-medium", view.className)}>
        <Icon className="size-4" />
        {view.text}
      </span>
    </li>
  );
}

const fmt = (value: number | undefined) => (value === undefined ? "-" : formatNumber(value));

function sentenceRow({ sentence, isNewOnset }: SpeechResult): { status: MeasureStatus; detail?: string } {
  if (!sentence) return { status: "skipped" };
  if (sentence === "jelas") return { status: "normal", detail: SENTENCE_LABELS.jelas };
  if (isNewOnset === "tidak") return { status: "normal", detail: `${SENTENCE_LABELS[sentence]}, sudah sejak lama` };
  return { status: "flagged", detail: SENTENCE_LABELS[sentence] };
}

type CheckDetailsProps = { session: CheckSession; cameraNotes: string[] };

export function CheckDetails({ session, cameraNotes }: CheckDetailsProps) {
  const { smile, arm, speech } = session;

  return (
    <section>
      <h2 className="text-title">Rincian pemeriksaan</h2>
      <ul className="mt-4 divide-y divide-line">
        <Row
          title="Cek senyum"
          status={smile.status}
          detail={smile.smm !== undefined ? `Kekompakan gerak ${fmt(smile.smm)}, beda bentuk mulut ${fmt(smile.dms)}` : smile.note}
        />
        <Row
          title="Cek lengan"
          status={arm.status}
          detail={arm.drift !== undefined ? `Selisih turun lengan ${fmt(arm.drift)}` : arm.note}
        />
        <Row title="Mengulang kalimat" {...sentenceRow(speech)} />
        <Row
          title="Ucapan “pa-ta-ka”"
          status={speech.pataka.status}
          detail={
            speech.pataka.repetitions !== undefined
              ? `${fmt(speech.pataka.repetitions)} kali dalam 5 detik`
              : speech.pataka.note
          }
        />
      </ul>
      {cameraNotes.length > 0 && (
        <p className="mt-3 max-w-2xl leading-relaxed">
          {cameraNotes.join(" ")} Jawaban Anda tetap dipakai.
        </p>
      )}
    </section>
  );
}
