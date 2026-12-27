import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { isPortalDemo } from "@/lib/portal/mode";
import type { PortalStore } from "@/lib/portal/store/portal-store";
import type { ActiveThresholds, AuditEntry, Recording, ThresholdProposal } from "@/lib/portal/types";

interface LocalData {
  recordings: Recording[];
  proposals: ThresholdProposal[];
  active: ActiveThresholds | null;
  audit: AuditEntry[];
}

const DATA_FILE = path.join(process.cwd(), ".data", "portal.json");
const EMPTY: LocalData = { recordings: [], proposals: [], active: null, audit: [] };

/**
 * Server seperti Vercel tidak mengizinkan menulis berkas. Di mode demo, data disimpan di memori.
 * shortcut: hilang saat server dimulai ulang dan tidak dibagi antar-instance, pakai Supabase untuk data asli.
 */
const memory = globalThis as typeof globalThis & { portalDemoData?: LocalData };

async function load(): Promise<LocalData> {
  if (memory.portalDemoData) return structuredClone(memory.portalDemoData);
  try {
    return { ...EMPTY, ...JSON.parse(await readFile(DATA_FILE, "utf-8")) };
  } catch {
    return structuredClone(EMPTY);
  }
}

async function save(data: LocalData) {
  if (memory.portalDemoData) {
    memory.portalDemoData = data;
    return;
  }
  try {
    await mkdir(path.dirname(DATA_FILE), { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    if (!isPortalDemo()) throw error;
    memory.portalDemoData = data;
  }
}

async function update(mutate: (data: LocalData) => void) {
  const data = await load();
  mutate(data);
  await save(data);
  return data;
}

const now = () => new Date().toISOString();

/** Penyimpanan berkas JSON untuk pengembangan lokal. Tidak dipakai di server produksi. */
export const localStore: PortalStore = {
  async listRecordings() {
    return (await load()).recordings;
  },

  async addRecordings(inputs) {
    const created = inputs.map((input) => ({ ...input, id: randomUUID(), batchId: null, createdAt: now() }));
    await update((data) => data.recordings.push(...created));
    return created;
  },

  async deleteRecording(code) {
    let deleted = false;
    await update((data) => {
      const remaining = data.recordings.filter((recording) => recording.code !== code);
      deleted = remaining.length < data.recordings.length;
      data.recordings = remaining;
    });
    return deleted;
  },

  async assignBatch(recordingIds, batchId) {
    const ids = new Set(recordingIds);
    await update((data) => {
      for (const recording of data.recordings) if (ids.has(recording.id)) recording.batchId = batchId;
    });
  },

  async listProposals() {
    return (await load()).proposals.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async addProposal(input) {
    const proposal = { ...input, id: randomUUID(), createdAt: now() };
    await update((data) => data.proposals.push(proposal));
    return proposal;
  },

  async decideProposal(id, decision) {
    await update((data) => {
      const proposal = data.proposals.find((p) => p.id === id);
      if (proposal) Object.assign(proposal, decision);
    });
  },

  async getActiveThresholds() {
    return (await load()).active;
  },

  async setActiveThresholds(value) {
    await update((data) => {
      data.active = value;
    });
  },

  async listAudit(limit) {
    return (await load()).audit.toSorted((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
  },

  async addAudit(entry) {
    await update((data) => data.audit.push({ ...entry, id: randomUUID(), at: now() }));
  },
};
