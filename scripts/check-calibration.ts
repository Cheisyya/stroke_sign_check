/** Uji kecil kalibrasi batas portal. Jalankan: npx tsx scripts/check-calibration.ts */
import assert from "node:assert/strict";
import { runCalibration } from "../src/lib/portal/calibration";
import { generateSampleBatch } from "../src/lib/portal/sample-data";
import { DEFAULT_THRESHOLDS } from "../src/lib/stroke/thresholds";

const RUNS = 200;
let pending = 0;
let flaggedBefore = 0;
let flaggedAfter = 0;

for (let seed = 1; seed <= RUNS; seed++) {
  const recordings = generateSampleBatch("uji", seed * 97).map((recording, i) => ({
    ...recording,
    id: String(i),
    batchId: null,
    createdAt: "",
  }));
  const { autoRejected, currentRates, proposedRates } = runCalibration(recordings, DEFAULT_THRESHOLDS);
  if (autoRejected) continue;

  pending++;
  const detectsMore = proposedRates.strokeDetected > currentRates.strokeDetected;
  assert.ok(proposedRates.strokeDetected >= currentRates.strokeDetected, `seed ${seed}: deteksi stroke berkurang`);
  assert.ok(
    detectsMore || proposedRates.nonStrokeFlagged <= currentRates.nonStrokeFlagged,
    `seed ${seed}: usulan lebih buruk lolos`,
  );
  flaggedBefore += currentRates.nonStrokeFlagged;
  flaggedAfter += proposedRates.nonStrokeFlagged;
}

assert.ok(pending > RUNS / 2, `hanya ${pending} dari ${RUNS} usulan yang lolos`);
assert.ok(flaggedAfter < flaggedBefore, "rata-rata salah tanda tidak berkurang");
console.log(`ok (${pending} dari ${RUNS} usulan lolos)`);
