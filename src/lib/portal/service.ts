import "server-only";
import { BATCH_SIZE, countPending, runCalibration, STABLE_SIZE } from "@/lib/portal/calibration";
import { generateSampleBatch } from "@/lib/portal/sample-data";
import { getPortalStore } from "@/lib/portal/store";
import { getActiveThresholds } from "@/lib/portal/thresholds";
import type { NewRecording } from "@/lib/portal/types";

/**
 * Setelah kedua kartu input mencapai 25 video valid baru, sistem otomatis
 * menghitung usulan batas dari gabungan data lama dan baru.
 */
async function calibrateIfReady(officer: string) {
  const store = getPortalStore();
  const recordings = await store.listRecordings();
  const pending = countPending(recordings);
  if (pending.stroke < BATCH_SIZE || pending.nonStroke < BATCH_SIZE) return null;

  const current = await getActiveThresholds();
  const result = runCalibration(recordings, current);
  const proposal = await store.addProposal({
    status: result.autoRejected ? "auto_rejected" : "pending",
    current,
    proposed: result.proposed,
    currentRates: result.currentRates,
    proposedRates: result.proposedRates,
    trainSize: result.trainSize,
    note: result.note,
    decidedBy: result.autoRejected ? "Sistem" : null,
    decidedAt: result.autoRejected ? new Date().toISOString() : null,
  });

  await store.assignBatch(
    recordings.filter((r) => r.batchId === null).map((r) => r.id),
    proposal.id,
  );
  await store.addAudit({
    officer,
    action: "Perhitungan otomatis",
    detail: result.autoRejected ? "Usulan ditolak otomatis" : "Usulan batas baru menunggu persetujuan",
  });
  return proposal;
}

export async function addRecording(recording: NewRecording) {
  const store = getPortalStore();
  const [created] = await store.addRecordings([recording]);
  await store.addAudit({
    officer: recording.officer,
    action: "Unggah data",
    detail: `${recording.group === "stroke" ? "Pasien stroke" : "Orang tanpa stroke"} · kode ${recording.code}`,
  });
  await calibrateIfReady(recording.officer);
  return created;
}

export async function addSampleBatch(officer: string) {
  const store = getPortalStore();
  const batch = generateSampleBatch(officer);
  await store.addRecordings(batch);
  await store.addAudit({ officer, action: "Tambah data contoh", detail: `${batch.length} data berlabel contoh` });
  await calibrateIfReady(officer);
}

export async function decideProposal(id: string, officer: string, approve: boolean) {
  const store = getPortalStore();
  const proposal = (await store.listProposals()).find((p) => p.id === id);
  if (!proposal || proposal.status !== "pending") throw new Error("Usulan tidak ditemukan atau sudah diputuskan.");

  const decidedAt = new Date().toISOString();
  await store.decideProposal(id, { status: approve ? "approved" : "rejected", decidedBy: officer, decidedAt });
  if (approve) {
    await store.setActiveThresholds({ thresholds: proposal.proposed, approvedBy: officer, approvedAt: decidedAt });
  }
  await store.addAudit({
    officer,
    action: approve ? "Setujui batas baru" : "Tolak usulan",
    detail: `Usulan ${id.slice(0, 8)}`,
  });
}

export async function getDashboard() {
  const store = getPortalStore();
  const [recordings, proposals, active, audit] = await Promise.all([
    store.listRecordings(),
    store.listProposals(),
    store.getActiveThresholds(),
    store.listAudit(15),
  ]);

  const strokeTotal = recordings.filter((r) => r.group === "stroke").length;
  const nonStrokeTotal = recordings.length - strokeTotal;

  return {
    recordings: recordings.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)),
    proposals,
    active,
    audit,
    pending: countPending(recordings),
    totals: { stroke: strokeTotal, nonStroke: nonStrokeTotal },
    isStable: strokeTotal >= STABLE_SIZE && nonStrokeTotal >= STABLE_SIZE,
  };
}
