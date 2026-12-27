import "server-only";
import { BATCH_SIZE, countPending, runCalibration, STABLE_SIZE } from "@/lib/portal/calibration";
import { generateSampleBatch } from "@/lib/portal/sample-data";
import { getPortalStore } from "@/lib/portal/store";
import { getActiveThresholds } from "@/lib/portal/thresholds";
import type { NewRecording, Recording, ThresholdProposal } from "@/lib/portal/types";

const SAMPLE_NOTE = "Dihitung dari data contoh. Kalau disetujui, batas di Cek Gejala tidak berubah.";

/**
 * Setelah kedua kartu input mencapai 25 video valid baru, sistem otomatis
 * menghitung usulan batas dari gabungan data lama dan baru. Data contoh dan data
 * asli dihitung terpisah supaya data contoh tidak pernah memengaruhi batas sebenarnya.
 */
async function calibrateIfReady(officer: string, isSample: boolean) {
  const store = getPortalStore();
  const recordings = (await store.listRecordings()).filter((r) => r.isSample === isSample);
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
    note: [result.note, isSample && SAMPLE_NOTE].filter(Boolean).join(" ") || null,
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
  await calibrateIfReady(recording.officer, recording.isSample);
  return created;
}

export async function addSampleBatch(officer: string) {
  const store = getPortalStore();
  const batch = generateSampleBatch(officer);
  await store.addRecordings(batch);
  await store.addAudit({ officer, action: "Tambah data contoh", detail: `${batch.length} data berlabel contoh` });
  await calibrateIfReady(officer, true);
}

/** Pasien boleh menarik izinnya (UU PDP Pasal 9). Seluruh angka dan titik geraknya ikut terhapus. */
export async function withdrawRecording(code: string, officer: string) {
  const store = getPortalStore();
  if (!(await store.deleteRecording(code))) return false;
  await store.addAudit({ officer, action: "Hapus data", detail: `Izin ditarik · kode ${code}` });
  return true;
}

export async function decideProposal(id: string, officer: string, approve: boolean) {
  const store = getPortalStore();
  const proposal = (await store.listProposals()).find((p) => p.id === id);
  if (!proposal || proposal.status !== "pending") throw new Error("Usulan tidak ditemukan atau sudah diputuskan.");

  const isSample = (await store.listRecordings()).some((r) => r.batchId === id && r.isSample);
  const decidedAt = new Date().toISOString();
  await store.decideProposal(id, { status: approve ? "approved" : "rejected", decidedBy: officer, decidedAt });
  if (approve && !isSample) {
    await store.setActiveThresholds({ thresholds: proposal.proposed, approvedBy: officer, approvedAt: decidedAt });
  }
  await store.addAudit({
    officer,
    action: approve ? "Setujui batas baru" : "Tolak usulan",
    detail: `Usulan ${id.slice(0, 8)}${isSample ? " dari data contoh, batas Cek Gejala tidak berubah" : ""}`,
  });
  return { isSample };
}

/** Versi 1 adalah batas awal. Persetujuan usulan dari data contoh tidak menambah versi. */
function thresholdVersions(proposals: ThresholdProposal[], recordings: Recording[]) {
  const sampleBatches = new Set(recordings.filter((r) => r.isSample).map((r) => r.batchId));
  const approved = proposals
    .filter((p) => p.status === "approved" && !sampleBatches.has(p.id))
    .toSorted((a, b) => (a.decidedAt ?? "").localeCompare(b.decidedAt ?? ""));
  return Object.fromEntries(approved.map((p, i) => [p.id, i + 2]));
}

export async function getDashboard() {
  const store = getPortalStore();
  const [recordings, proposals, active, audit] = await Promise.all([
    store.listRecordings(),
    store.listProposals(),
    store.getActiveThresholds(),
    store.listAudit(15),
  ]);

  const real = recordings.filter((r) => !r.isSample);
  const strokeTotal = real.filter((r) => r.group === "stroke").length;
  const nonStrokeTotal = real.length - strokeTotal;

  return {
    recordings: recordings.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)),
    proposals,
    active,
    versions: thresholdVersions(proposals, recordings),
    audit,
    pending: countPending(real),
    totals: { stroke: strokeTotal, nonStroke: nonStrokeTotal },
    isStable: strokeTotal >= STABLE_SIZE && nonStrokeTotal >= STABLE_SIZE,
  };
}
