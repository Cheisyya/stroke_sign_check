import { THRESHOLD_INFO, type ThresholdKey, type Thresholds } from "@/lib/stroke/thresholds";
import { formatNumber } from "@/lib/utils";

const KEYS = Object.keys(THRESHOLD_INFO) as ThresholdKey[];

const formatLimit = (key: ThresholdKey, value: number) =>
  `${THRESHOLD_INFO[key].direction === "below" ? "<" : ">"} ${formatNumber(value)}`;

type ThresholdTableProps = {
  current: Thresholds;
  proposed?: Thresholds;
  /** Judul kolom angka saat ini; riwayat memakai "Lama". */
  currentLabel?: string;
  /** Sumber hanya berlaku untuk batas awal, bukan batas hasil perhitungan. */
  showSource?: boolean;
};

/** Batas yang berlaku dan usulannya dalam satu tabel. */
export function ThresholdTable({ current, proposed, currentLabel = "Berlaku", showSource = false }: ThresholdTableProps) {
  return (
    <table className="w-full text-[15px]">
      <thead className="text-sm text-muted">
        <tr>
          <th className="pb-3 text-left font-normal">Ditandai bila</th>
          <th className="pb-3 pl-4 text-right font-normal">{currentLabel}</th>
          {proposed && <th className="pb-3 pl-4 text-right font-normal">Usulan</th>}
        </tr>
      </thead>
      <tbody className="divide-y divide-line border-y border-line">
        {KEYS.map((key) => (
          <tr key={key}>
            <td className="py-3">
              <p className="text-ink">{THRESHOLD_INFO[key].label}</p>
              {showSource && <p className="text-[13px] text-muted">{THRESHOLD_INFO[key].source}</p>}
            </td>
            <td className="py-3 pl-4 text-right whitespace-nowrap tabular-nums">{formatLimit(key, current[key])}</td>
            {proposed && (
              <td className="py-3 pl-4 text-right font-semibold whitespace-nowrap text-ink tabular-nums">
                {formatLimit(key, proposed[key])}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
