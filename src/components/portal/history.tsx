import { ChevronDown } from "lucide-react";
import { RateComparison } from "@/components/portal/rate-comparison";
import { ThresholdTable } from "@/components/portal/threshold-table";
import type { AuditEntry, ProposalStatus, ThresholdProposal } from "@/lib/portal/types";
import { formatDateTime } from "@/lib/utils";

const STATUS_LABEL: Record<ProposalStatus, string> = {
  pending: "Menunggu keputusan",
  approved: "Disetujui",
  rejected: "Ditolak petugas",
  auto_rejected: "Ditolak otomatis",
};

type HistoryProps = {
  proposals: ThresholdProposal[];
  /** Nomor versi per id usulan yang disetujui. */
  versions: Record<string, number>;
  audit: AuditEntry[];
};

export function History({ proposals, versions, audit }: HistoryProps) {
  // Usulan yang masih menunggu sudah tampil di Ringkasan.
  const decided = proposals.filter((proposal) => proposal.status !== "pending");

  return (
    <div className="space-y-12">
      {decided.length > 0 && (
        <section>
          <h2 className="text-subtitle">Keputusan batas</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {decided.map((proposal) => (
              <li key={proposal.id}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="font-medium text-ink">
                        {versions[proposal.id] ? `Versi ${versions[proposal.id]} disetujui` : STATUS_LABEL[proposal.status]}
                      </span>
                      <span className="block text-sm text-muted sm:ml-3 sm:inline">
                        {formatDateTime(proposal.decidedAt ?? proposal.createdAt)}
                      </span>
                    </span>
                    <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="space-y-8 pt-2 pb-8">
                    {proposal.note && <p>{proposal.note}</p>}
                    <RateComparison before={proposal.currentRates} after={proposal.proposedRates} />
                    <ThresholdTable current={proposal.current} proposed={proposal.proposed} currentLabel="Lama" />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-subtitle">Aktivitas</h2>
        <p className="mt-1">Catatan ini tidak bisa diubah dari portal.</p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {audit.map((entry) => (
            <li key={entry.id} className="grid gap-x-8 gap-y-0.5 py-4 text-[15px] sm:grid-cols-[1fr_auto]">
              <p className="font-medium text-ink">{entry.action}</p>
              <p className="text-sm text-muted sm:text-right">{formatDateTime(entry.at)}</p>
              <p className="sm:col-span-2">
                {entry.detail}, oleh {entry.officer}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
