import { isFlagged, type ThresholdKey, type Thresholds } from "@/lib/stroke/thresholds";
import type { DetectionRates, Recording, RecordingMetrics } from "@/lib/portal/types";

/** Setiap kartu input butuh 25 video valid baru sebelum perhitungan otomatis. */
export const BATCH_SIZE = 25;
/** Di bawah jumlah ini dasbor menampilkan peringatan hasil belum stabil. */
export const STABLE_SIZE = 100;
const TRAIN_SHARE = 0.7;
const MIN_PER_GROUP = 5;
const MAX_ROUNDS = 5;

const METRIC_FOR: Record<ThresholdKey, keyof RecordingMetrics> = {
  smmMin: "smm",
  dmsMax: "dms",
  ratioMin: "ratio",
  armDriftMax: "armDrift",
  patakaMin: "pataka",
  irregularityMax: "irregularity",
};

const THRESHOLD_KEYS = Object.keys(METRIC_FOR) as ThresholdKey[];

function isRecordingFlagged(metrics: RecordingMetrics, thresholds: Thresholds) {
  return THRESHOLD_KEYS.some((key) => isFlagged(key, metrics[METRIC_FOR[key]], thresholds));
}

function share(part: number, total: number) {
  return total === 0 ? 0 : part / total;
}

function detectionRates(recordings: Recording[], thresholds: Thresholds): DetectionRates {
  const stroke = recordings.filter((r) => r.group === "stroke");
  const mild = stroke.filter((r) => r.severity === "ringan_sedang");
  const nonStroke = recordings.filter((r) => r.group === "non_stroke");
  const flagged = (list: Recording[]) => list.filter((r) => isRecordingFlagged(r.metrics, thresholds)).length;

  return {
    strokeDetected: share(flagged(stroke), stroke.length),
    mildDetected: share(flagged(mild), mild.length),
    nonStrokeFlagged: share(flagged(nonStroke), nonStroke.length),
    testSize: recordings.length,
  };
}

/** Hash FNV-1a dari kode acak, supaya pembagian data selalu sama untuk rekaman yang sama. */
function stableHash(text: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) / 0xffffffff;
}

/** Sekitar 70% untuk menghitung dan 30% untuk menguji. Data uji tidak pernah dipakai menghitung. */
function splitTrainTest(recordings: Recording[]) {
  const train: Recording[] = [];
  const test: Recording[] = [];
  for (const recording of recordings) {
    (stableHash(recording.code) < TRAIN_SHARE ? train : test).push(recording);
  }
  return { train, test };
}

/** Titik tengah antarnilai yang berdekatan, supaya batas tidak menempel pada satu rekaman. */
function candidateLimits(key: ThresholdKey, train: Recording[]) {
  const sorted = [...new Set(train.map((r) => r.metrics[METRIC_FOR[key]]))].sort((a, b) => a - b);
  const digits = key === "patakaMin" || key === "irregularityMax" ? 1 : 3;
  return sorted.slice(1).map((value, i) => Number(((value + sorted[i]) / 2).toFixed(digits)));
}

/**
 * Mencari batas yang memaksimalkan indeks Youden (sensitivitas + spesifisitas - 1)
 * dari aturan gabungan. Seseorang ditandai bila salah satu ukuran melewati batas,
 * jadi tiap batas dinilai bersama batas lainnya, bukan sendiri-sendiri. Usulan yang
 * mengurangi deteksi pasien stroke pada data hitung dilewati.
 * shortcut: waktunya kuadrat terhadap jumlah data, ganti pencarian bila data sudah ribuan.
 */
function proposeThresholds(train: Recording[], current: Thresholds): Thresholds {
  const strokeCount = train.filter((r) => r.group === "stroke").length;
  if (strokeCount < MIN_PER_GROUP || train.length - strokeCount < MIN_PER_GROUP) return current;

  const candidates = THRESHOLD_KEYS.map((key) => ({ key, limits: candidateLimits(key, train) }));
  const currentRates = detectionRates(train, current);
  let best = { thresholds: current, score: currentRates.strokeDetected - currentRates.nonStrokeFlagged };

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const scoreBefore = best.score;
    for (const { key, limits } of candidates) {
      for (const limit of limits) {
        const thresholds = { ...best.thresholds, [key]: limit };
        const rates = detectionRates(train, thresholds);
        const score = rates.strokeDetected - rates.nonStrokeFlagged;
        if (rates.strokeDetected >= currentRates.strokeDetected && score > best.score) best = { thresholds, score };
      }
    }
    if (best.score === scoreBefore) break;
  }
  return best.thresholds;
}

/** Alasan usulan ditolak otomatis, atau null bila layak diperiksa petugas. */
function rejectionReason(current: DetectionRates, proposed: DetectionRates) {
  if (proposed.strokeDetected < current.strokeDetected) return "pasien stroke yang terdeteksi berkurang";
  const detectsMore = proposed.strokeDetected > current.strokeDetected;
  if (!detectsMore && proposed.nonStrokeFlagged > current.nonStrokeFlagged) {
    return "orang tanpa stroke yang salah ditandai bertambah, tanpa tambahan deteksi";
  }
  return null;
}

interface CalibrationResult {
  proposed: Thresholds;
  currentRates: DetectionRates;
  proposedRates: DetectionRates;
  trainSize: number;
  autoRejected: boolean;
  note: string | null;
}

/**
 * Usulan batas dihitung dari gabungan data lama dan baru, lalu batas lama dan
 * usulan diuji pada data uji yang sama. Usulan yang lebih buruk ditolak otomatis.
 */
export function runCalibration(recordings: Recording[], current: Thresholds): CalibrationResult {
  const { train, test } = splitTrainTest(recordings);
  const proposed = proposeThresholds(train, current);
  const currentRates = detectionRates(test, current);
  const proposedRates = detectionRates(test, proposed);
  const reason = rejectionReason(currentRates, proposedRates);

  return {
    proposed,
    currentRates,
    proposedRates,
    trainSize: train.length,
    autoRejected: reason !== null,
    note: reason && `Ditolak otomatis: ${reason}.`,
  };
}

export function countPending(recordings: Recording[]) {
  const pending = recordings.filter((r) => r.batchId === null);
  return {
    stroke: pending.filter((r) => r.group === "stroke").length,
    nonStroke: pending.filter((r) => r.group === "non_stroke").length,
  };
}
