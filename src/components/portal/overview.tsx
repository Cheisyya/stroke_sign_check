import { AlertTriangle, Info } from "lucide-react";
import { BatchProgress } from "@/components/portal/batch-progress";
import { ProposalDecision } from "@/components/portal/proposal-decision";
import { RateComparison } from "@/components/portal/rate-comparison";
import { ThresholdTable } from "@/components/portal/threshold-table";
import { Notice } from "@/components/ui/notice";
import { STABLE_SIZE } from "@/lib/portal/calibration";
import type { getDashboard } from "@/lib/portal/service";
import type { ThresholdProposal } from "@/lib/portal/types";
import { DEFAULT_THRESHOLDS } from "@/lib/stroke/thresholds";
import { formatDateTime } from "@/lib/utils";

type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

function ProposalReview({ proposal }: { proposal: ThresholdProposal }) {
  return (
    <section className="space-y-9">
      <div>
        <h2 className="text-title">Batas baru menunggu keputusan</h2>
        <p className="mt-2 max-w-2xl leading-relaxed">
          Dihitung dari {proposal.trainSize} data, lalu diuji pada {proposal.proposedRates.testSize} data lain yang tidak
          ikut dihitung.
        </p>
        {proposal.note && <p className="mt-2 max-w-2xl font-medium text-ink">{proposal.note}</p>}
      </div>
      <RateComparison before={proposal.currentRates} after={proposal.proposedRates} />
      <div className="grid gap-9 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-14">
        <ThresholdTable current={proposal.current} proposed={proposal.proposed} />
        <ProposalDecision proposalId={proposal.id} />
      </div>
    </section>
  );
}

function ActiveThresholdsSection({ active, version }: { active: Dashboard["active"]; version: number }) {
  const approval = active?.approvedBy && active.approvedAt ? active : null;

  return (
    <section className="grid gap-5 lg:grid-cols-[20rem_1fr] lg:gap-16">
      <div>
        <h2 className="text-subtitle">Batas yang berlaku, versi {version}</h2>
        <p className="mt-2 leading-relaxed">
          {approval
            ? `Disetujui ${approval.approvedBy}, ${formatDateTime(approval.approvedAt as string)}.`
            : "Masih batas awal. Dipakai di Cek Gejala sampai ada usulan yang disetujui."}
        </p>
      </div>
      <ThresholdTable current={active?.thresholds ?? DEFAULT_THRESHOLDS} showSource={!approval} />
    </section>
  );
}

export function Overview({ dashboard }: { dashboard: Dashboard }) {
  const { totals, proposals, pending, active, isStable } = dashboard;
  const version = Object.keys(dashboard.versions).length + 1;
  const waiting = proposals.find((proposal) => proposal.status === "pending");
  const autoRejected = proposals[0]?.status === "auto_rejected" ? proposals[0] : null;

  return (
    <div className="space-y-10 sm:space-y-14">
      {waiting ? (
        <ProposalReview proposal={waiting} />
      ) : (
        <>
          <BatchProgress pending={pending} />
          {autoRejected && (
            <Notice tone="neutral">
              <Info />
              <p>Usulan terakhir ditolak otomatis. {autoRejected.note}</p>
            </Notice>
          )}
          <ActiveThresholdsSection active={active} version={version} />
        </>
      )}

      {!isStable && (
        <Notice tone="caution">
          <AlertTriangle />
          <p>
            <strong className="font-semibold">Data masih sedikit, hasil belum stabil.</strong> Data asli: {totals.stroke}{" "}
            pasien stroke dan {totals.nonStroke} orang tanpa stroke, dari target {STABLE_SIZE} + {STABLE_SIZE}.
          </p>
        </Notice>
      )}
    </div>
  );
}
