import { METRIC_FIELDS } from "@/lib/portal/metric-fields";
import type { Recording } from "@/lib/portal/types";
import { formatNumber } from "@/lib/utils";

const VISIBLE_ROWS = 20;

function groupLabel({ group, severity, nonStrokeKind }: Recording) {
  if (group === "stroke") return severity === "berat" ? "Stroke berat" : "Stroke ringan–sedang";
  return nonStrokeKind === "sehat" ? "Sehat" : "Mirip stroke";
}

type RecordingsTableProps = { recordings: Recording[]; storageLabel: string };

export function RecordingsTable({ recordings, storageLabel }: RecordingsTableProps) {
  if (recordings.length === 0) return <p className="text-muted">Belum ada data yang tersimpan.</p>;

  return (
    <section>
      <p className="max-w-2xl leading-relaxed">
        {recordings.length} data tersimpan di {storageLabel}. Hanya angka dan kode acak, tanpa video, suara, atau
        identitas.
      </p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[62rem] text-[15px]">
          <thead className="text-sm text-muted">
            <tr>
              <th className="pb-3 text-left font-normal">Kode</th>
              <th className="pb-3 pl-4 text-left font-normal">Kelompok</th>
              <th className="pb-3 pl-4 text-left font-normal">Usia</th>
              {METRIC_FIELDS.map(({ key, label }) => (
                <th key={key} className="pb-3 pl-4 text-right font-normal">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line border-y border-line">
            {recordings.slice(0, VISIBLE_ROWS).map((recording) => (
              <tr key={recording.id}>
                <td className="py-3 whitespace-nowrap text-ink">
                  {recording.code}
                  {recording.isSample && <span className="ml-2 text-sm text-muted">contoh</span>}
                </td>
                <td className="py-3 pl-4">{groupLabel(recording)}</td>
                <td className="py-3 pl-4 whitespace-nowrap">{recording.ageGroup}</td>
                {METRIC_FIELDS.map(({ key }) => (
                  <td key={key} className="py-3 pl-4 text-right tabular-nums">
                    {formatNumber(recording.metrics[key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {recordings.length > VISIBLE_ROWS && (
        <p className="mt-4 text-sm text-muted">Menampilkan {VISIBLE_ROWS} data terbaru.</p>
      )}
    </section>
  );
}
