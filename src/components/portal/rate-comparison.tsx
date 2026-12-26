import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { DetectionRates } from "@/lib/portal/types";
import { cn } from "@/lib/utils";

const RATES = [
  { key: "strokeDetected", label: "Pasien stroke terdeteksi", higherIsBetter: true },
  { key: "mildDetected", label: "Gejala ringan terdeteksi", higherIsBetter: true },
  { key: "nonStrokeFlagged", label: "Tanpa stroke, tetapi ditandai", higherIsBetter: false },
] as const;

const percent = (value: number) => `${Math.round(value * 100)}%`;

function describeChange(before: number, after: number, higherIsBetter: boolean) {
  if (percent(before) === percent(after)) return { icon: Minus, text: "Tetap", className: "text-muted" };
  const rises = after > before;
  const better = rises === higherIsBetter;
  return {
    icon: rises ? ArrowUpRight : ArrowDownRight,
    text: `${better ? "Lebih baik" : "Lebih buruk"}, dari ${percent(before)}`,
    className: better ? "text-brand-strong" : "font-medium text-ink",
  };
}

type RateComparisonProps = { before: DetectionRates; after: DetectionRates };

/** Hasil uji usulan dibanding batas lama, pada data uji yang sama. */
export function RateComparison({ before, after }: RateComparisonProps) {
  return (
    <dl className="grid gap-y-5 sm:grid-cols-3 sm:divide-x sm:divide-line">
      {RATES.map(({ key, label, higherIsBetter }) => {
        const change = describeChange(before[key], after[key], higherIsBetter);
        const Icon = change.icon;
        return (
          <div
            key={key}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 sm:block sm:px-7 sm:first:pl-0 sm:last:pr-0"
          >
            <dt>{label}</dt>
            <dd className="row-span-2 text-title font-semibold tabular-nums text-ink sm:mt-1">{percent(after[key])}</dd>
            <dd className={cn("flex items-center gap-1.5 text-sm sm:mt-1", change.className)}>
              <Icon className="size-4 shrink-0" />
              {change.text}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
