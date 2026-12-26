import type { Point } from "@/lib/stroke/math";

export type MeasureStatus = "normal" | "flagged" | "inconclusive" | "skipped";

/** Titik wajah yang disimpan per frame, sudah dipilih dari 478 titik MediaPipe. */
export interface FaceFrame {
  t: number;
  points: Record<number, Point>;
}

/** Koordinat dunia MediaPipe Pose dalam meter, sumbu y mengarah ke bawah. */
export interface Point3 extends Point {
  z: number;
}

export interface ArmSide {
  shoulder: Point3;
  elbow: Point3;
  wrist: Point3;
}

export interface PoseFrame {
  t: number;
  left: ArmSide;
  right: ArmSide;
  /** Semua titik Pose di gambar (0 sampai 1), hanya untuk digambar di layar. */
  screen: Point[];
}

export interface LoudnessSample {
  t: number;
  db: number;
}

export interface SmileResult {
  status: MeasureStatus;
  smm?: number;
  dms?: number;
  ratio?: number;
  note?: string;
}

export interface ArmResult {
  status: MeasureStatus;
  drift?: number;
  note?: string;
}

export interface PatakaResult {
  status: MeasureStatus;
  syllables?: number;
  repetitions?: number;
  ratePerSecond?: number;
  irregularity?: number;
  note?: string;
}

export type NewOnsetAnswer = "ya" | "tidak" | "tidak_yakin";

export type SentenceAnswer = "jelas" | "pelo" | "tertukar" | "tidak_bisa";

export interface SpeechResult {
  /** Penilaian pasien atau keluarga setelah mendengar rekaman kalimat; null bila dilewati. */
  sentence: SentenceAnswer | null;
  /** Ditanyakan bila kalimatnya tidak jelas, atau di halaman hasil bila hitungan suara meragukan. */
  isNewOnset: NewOnsetAnswer | null;
  pataka: PatakaResult;
}

export const FAMILY_QUESTION_KEYS = ["face", "speech", "numbness", "vision", "headache"] as const;
export type FamilyQuestionKey = (typeof FAMILY_QUESTION_KEYS)[number];
export type FamilyAnswers = Record<FamilyQuestionKey, boolean | null>;

export type LastKnownWell = { kind: "time"; iso: string } | { kind: "unknown" };

export interface CheckSession {
  createdAt: string;
  smile: SmileResult;
  arm: ArmResult;
  speech: SpeechResult;
  family: FamilyAnswers;
  lastKnownWell: LastKnownWell;
}
