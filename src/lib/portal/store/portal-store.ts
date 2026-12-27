import type {
  ActiveThresholds,
  AuditEntry,
  NewRecording,
  Recording,
  ThresholdProposal,
} from "@/lib/portal/types";

/**
 * Kontrak penyimpanan portal. Ada dua implementasi: Supabase (PostgreSQL
 * dengan Row Level Security) untuk rilis, dan berkas JSON lokal untuk
 * pengembangan tanpa akun Supabase.
 */
export interface PortalStore {
  listRecordings(): Promise<Recording[]>;
  addRecordings(recordings: NewRecording[]): Promise<Recording[]>;
  /** Mengembalikan false bila kodenya tidak ditemukan. */
  deleteRecording(code: string): Promise<boolean>;
  assignBatch(recordingIds: string[], batchId: string): Promise<void>;

  listProposals(): Promise<ThresholdProposal[]>;
  addProposal(proposal: Omit<ThresholdProposal, "id" | "createdAt">): Promise<ThresholdProposal>;
  decideProposal(id: string, decision: Pick<ThresholdProposal, "status" | "decidedBy" | "decidedAt">): Promise<void>;

  getActiveThresholds(): Promise<ActiveThresholds | null>;
  setActiveThresholds(value: ActiveThresholds): Promise<void>;

  listAudit(limit: number): Promise<AuditEntry[]>;
  addAudit(entry: Omit<AuditEntry, "id" | "at">): Promise<void>;
}
