import type { Thresholds } from "@/lib/stroke/thresholds";

export type RecordingGroup = "stroke" | "non_stroke";
export type Severity = "ringan_sedang" | "berat";
export type NonStrokeKind = "sehat" | "mirip_stroke";
export type AffectedPart = "wajah" | "lengan" | "bicara";
export type AgeGroup = "18-39" | "40-59" | "60+";

/** Angka hasil pengolahan video. Video, suara, dan identitas tidak pernah disimpan. */
export interface RecordingMetrics {
  smm: number;
  dms: number;
  ratio: number;
  armDrift: number;
  pataka: number;
  irregularity: number;
}

export interface Keypoints {
  /** Sudut bibir kanan dan kiri dalam koordinat wajah, 2 sampel per detik. */
  mouth: [number, number, number, number][];
  /** Tinggi pergelangan kiri dan kanan dalam meter, 2 sampel per detik. */
  wrists: [number, number][];
}

export interface Recording {
  id: string;
  code: string;
  group: RecordingGroup;
  severity: Severity | null;
  affected: AffectedPart[];
  nonStrokeKind: NonStrokeKind | null;
  ageGroup: AgeGroup;
  metrics: RecordingMetrics;
  keypoints: Keypoints | null;
  officer: string;
  isSample: boolean;
  /** Proposal yang sudah memakai rekaman ini sebagai data baru. */
  batchId: string | null;
  createdAt: string;
}

export type NewRecording = Omit<Recording, "id" | "batchId" | "createdAt">;

export interface DetectionRates {
  strokeDetected: number;
  mildDetected: number;
  nonStrokeFlagged: number;
  testSize: number;
}

export type ProposalStatus = "pending" | "approved" | "rejected" | "auto_rejected";

export interface ThresholdProposal {
  id: string;
  createdAt: string;
  status: ProposalStatus;
  current: Thresholds;
  proposed: Thresholds;
  currentRates: DetectionRates;
  proposedRates: DetectionRates;
  trainSize: number;
  note: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
}

export interface ActiveThresholds {
  thresholds: Thresholds;
  approvedBy: string | null;
  approvedAt: string | null;
}

export interface AuditEntry {
  id: string;
  at: string;
  officer: string;
  action: string;
  detail: string;
}
