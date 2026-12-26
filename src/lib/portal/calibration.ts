import { isFlagged, THRESHOLD_INFO, type ThresholdKey, type Thresholds } from "@/lib/stroke/thresholds";
import type { DetectionRates, Recording, RecordingMetrics } from "@/lib/portal/types";

/** Setiap kartu input butuh 25 video valid baru sebelum perhitungan otomatis. */
export const BATCH_SIZE = 25;
/** Di bawah jumlah ini dasbor menampilkan peringatan hasil belum stabil. */
export const STABLE_SIZE = 100;
const TRAIN_SHARE = 0.7;
const MIN_PER_GROUP = 5;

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

/**
 * Mencari batas satu ukuran yang memaksimalkan indeks Youden
 * (sensitivitas + spesifisitas - 1) pada data hitung.
 */
function bestThreshold(key: ThresholdKey, train: Recording[], fallback: number) {
  const metric = METRIC_FOR[key];
  const strokeValues = train.filter((r) => r.group === "stroke").map((r) => r.metrics[metric]);
  const otherValues = train.filter((r) => r.group === "non_stroke").map((r) => r.metrics[metric]);
  if (strokeValues.length < MIN_PER_GROUP || otherValues.length < MIN_PER_GROUP) return fallback;

  const below = THRESHOLD_INFO[key].direction === "below";
  const sorted = [...new Set([...strokeValues, ...otherValues])].sort((a, b) => a - b);
  const candidates = sorted.slice(1).map((value, i) => (value + sorted[i]) / 2);

  let best = { value: fallback, score: -Infinity };
  for (const candidate of candidates) {
    const flag = (value: number) => (below ? value < candidate : value > candidate);
    const sensitivity = share(strokeValues.filter(flag).length, strokeValues.length);
    const specificity = 1 - share(otherValues.filter(flag).length, otherValues.length);
    const score = sensitivity + specificity - 1;
    if (score > best.score) best = { value: candidate, score };
  }
  return Number(best.value.toFixed(key === "patakaMin" || key === "irregularityMax" ? 1 : 3));
}

function proposeThresholds(train: Recording[], current: Thresholds): Thresholds {
  const proposed = { ...current };
  for (const key of THRESHOLD_KEYS) proposed[key] = bestThreshold(key, train, current[key]);
  return proposed;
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
 * usulan diuji pada data uji yang sama. Usulan ditolak otomatis bila pasien
 * stroke yang terdeteksi berkurang.
 */
export function runCalibration(recordings: Recording[], current: Thresholds): CalibrationResult {
  const { train, test } = splitTrainTest(recordings);
  const proposed = proposeThresholds(train, current);
  const currentRates = detectionRates(test, current);
  const proposedRates = detectionRates(test, proposed);
  const autoRejected = proposedRates.strokeDetected < currentRates.strokeDetected;

  return {
    proposed,
    currentRates,
    proposedRates,
    trainSize: train.length,
    autoRejected,
    note: autoRejected ? "Ditolak otomatis: pasien stroke yang terdeteksi berkurang." : null,
  };
}

export function countPending(recordings: Recording[]) {
  const pending = recordings.filter((r) => r.batchId === null);
  return {
    stroke: pending.filter((r) => r.group === "stroke").length,
    nonStroke: pending.filter((r) => r.group === "non_stroke").length,
  };
}
