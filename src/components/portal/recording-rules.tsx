import { AudioLines, MessageCircle } from "lucide-react";
import { ArmsExample, FaceExample } from "@/components/check/illustrations";
import { TEST_SENTENCE } from "@/lib/stroke/result-rules";

const MOVEMENTS = [
  {
    text: "Wajah diam, lalu tersenyum memperlihatkan gigi.",
    example: (
      <>
        <FaceExample expression="neutral" />
        <FaceExample expression="smile" />
      </>
    ),
  },
  { text: "Kedua lengan lurus ke depan selama 10 detik, bahu sampai pergelangan terlihat.", example: <ArmsExample /> },
  {
    text: `Mengulang kalimat “${TEST_SENTENCE}”, lalu mengucapkan “pa-ta-ka” berulang selama 5 detik.`,
    example: (
      <>
        <MessageCircle className="size-8 text-brand-strong" />
        <AudioLines className="size-8 text-brand-strong" />
      </>
    ),
  },
];

const RULES = [
  "Kamera tepat di depan wajah, setinggi mata, dan tidak dipegang tangan.",
  "Kepala sampai kedua tangan terlihat sejak awal, minimal 1080p.",
  "Wajah menoleh, menunduk, atau miring maksimal sekitar 10°.",
  "Cahaya rata dari depan, tanpa masker, ruangan tenang, hanya satu orang berbicara.",
  "Pasien berbaring: naikkan sandaran kepala bila dokter mengizinkan, kamera sejajar wajah.",
  "Cara merekam pasien stroke dan orang tanpa stroke harus sama.",
];

export function RecordingRules() {
  return (
    <section>
      <h2 className="text-subtitle">Isi video, sekitar 35 detik</h2>
      <ol className="mt-4 space-y-4 text-[15px] leading-relaxed">
        {MOVEMENTS.map(({ text, example }, index) => (
          <li key={text} className="flex items-center gap-3">
            <span className="w-3 shrink-0 font-semibold text-brand-strong tabular-nums">{index + 1}</span>
            <div
              aria-hidden="true"
              className="flex h-16 w-28 shrink-0 items-center justify-center gap-1 rounded-2xl bg-brand-soft p-2"
            >
              {example}
            </div>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <details className="mt-5 border-t border-line pt-4 text-[15px]">
        <summary className="cursor-pointer font-medium text-ink">Aturan merekam</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-brand">
          {RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}
