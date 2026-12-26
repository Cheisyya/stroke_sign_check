import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { MeasureStatus } from "@/lib/stroke/types";
import { formatNumber } from "@/lib/utils";

type Metric = { label: string; value: number | undefined; unit?: string };

type MeasureSummaryProps = {
  status: MeasureStatus;
  metrics: Metric[];
  note?: string;
};

const STATUS_BADGE = {
  normal: { tone: "brand", icon: CheckCircle2, text: "Tidak ada tanda" },
  flagged: { tone: "danger", icon: AlertTriangle, text: "Ada tanda" },
  inconclusive: { tone: "caution", icon: HelpCircle, text: "Belum bisa dinilai" },
  skipped: { tone: "neutral", icon: HelpCircle, text: "Dilewati" },
} as const;

export function MeasureSummary({ status, metrics, note }: MeasureSummaryProps) {
  const badge = STATUS_BADGE[status];
  const Icon = badge.icon;
  const visibleMetrics = metrics.filter((metric) => metric.value !== undefined);

  return (
    <div className="rounded-2xl bg-canvas p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-ink">Hasil</p>
        <Badge tone={badge.tone}>
          <Icon />
          {badge.text}
        </Badge>
      </div>
      {visibleMetrics.length > 0 && (
        <dl className="mt-3 grid grid-cols-2 gap-5 sm:grid-cols-3">
          {visibleMetrics.map((metric) => (
            <div key={metric.label}>
              <dt className="text-sm text-muted">{metric.label}</dt>
              <dd className="text-xl font-medium text-ink tabular-nums">
                {formatNumber(metric.value as number)}
                {metric.unit && <span className="ml-0.5 text-sm font-medium text-muted">{metric.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {note && <p className="mt-3 text-[15px] leading-relaxed text-body">{note}</p>}
    </div>
  );
}
