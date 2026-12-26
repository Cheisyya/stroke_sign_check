import { mean, quantile, standardDeviation } from "@/lib/stroke/math";
import { isFlagged, type Thresholds } from "@/lib/stroke/thresholds";
import type { LoudnessSample, PatakaResult } from "@/lib/stroke/types";

export const PATAKA_DURATION_MS = 5000;

/** Satu puncak dihitung sebagai suku kata bila didahului penurunan minimal 2 dB (de Jong & Wempe, 2007). */
const MIN_DIP_DB = 2;
/** Puncak di bawah (puncak terkeras - 25 dB) dianggap hening. */
const SILENCE_RANGE_DB = 25;
const MIN_PEAK_GAP_MS = 60;
const MIN_LOUDNESS_DB = -50;
const SYLLABLES_PER_PATAKA = 3;

/** Mengubah potongan sinyal mentah menjadi kekerasan dalam desibel. */
export function rmsToDecibel(samples: Float32Array) {
  let sum = 0;
  for (const value of samples) sum += value * value;
  const rms = Math.sqrt(sum / samples.length);
  return 20 * Math.log10(Math.max(rms, 1e-8));
}

function smooth(samples: LoudnessSample[]) {
  return samples.map((sample, i) => {
    const neighbours = samples.slice(Math.max(0, i - 1), i + 2);
    return { t: sample.t, db: mean(neighbours.map((n) => n.db)) };
  });
}

function detectSyllablePeaks(raw: LoudnessSample[]) {
  const samples = smooth(raw);
  const loudness = samples.map((s) => s.db);
  const silenceFloor = Math.max(
    quantile(loudness, 0.99) - SILENCE_RANGE_DB,
    quantile(loudness, 0.1) + MIN_DIP_DB * 3,
  );

  const peaks: LoudnessSample[] = [];
  let lowestSincePeak = Infinity;

  for (let i = 1; i < samples.length - 1; i++) {
    const current = samples[i];
    lowestSincePeak = Math.min(lowestSincePeak, current.db);

    const isLocalMax = current.db > samples[i - 1].db && current.db >= samples[i + 1].db;
    if (!isLocalMax || current.db < silenceFloor) continue;

    const previous = peaks[peaks.length - 1];
    const hasDip = current.db - lowestSincePeak >= MIN_DIP_DB;
    const farEnough = !previous || current.t - previous.t >= MIN_PEAK_GAP_MS;

    if (hasDip && farEnough) {
      peaks.push(current);
      lowestSincePeak = current.db;
    } else if (previous && current.db > previous.db) {
      // Masih suku kata yang sama, tetapi puncaknya lebih tinggi.
      peaks[peaks.length - 1] = current;
      lowestSincePeak = current.db;
    }
  }

  return peaks;
}

/**
 * Kecepatan = 1 / rata-rata P dan ketidakteraturan = SD(P) / rata-rata P × 100%,
 * dengan P jarak waktu antarpuncak (Wang dkk., 2008).
 */
export function evaluatePataka(samples: LoudnessSample[], thresholds: Thresholds): PatakaResult {
  if (samples.length < 20 || quantile(samples.map((s) => s.db), 0.99) < MIN_LOUDNESS_DB) {
    return { status: "inconclusive", note: "Suara terlalu pelan atau mikrofon tidak menangkap suara." };
  }

  const peaks = detectSyllablePeaks(samples);
  if (peaks.length < SYLLABLES_PER_PATAKA) {
    return {
      status: "inconclusive",
      syllables: peaks.length,
      note: "Suku kata yang terdengar terlalu sedikit untuk dihitung.",
    };
  }

  const intervals = peaks.slice(1).map((peak, i) => (peak.t - peaks[i].t) / 1000);
  const averageInterval = mean(intervals);
  const ratePerSecond = 1 / averageInterval;
  const irregularity = (standardDeviation(intervals) / averageInterval) * 100;
  const repetitions = peaks.length / SYLLABLES_PER_PATAKA;

  const flagged =
    isFlagged("patakaMin", repetitions, thresholds) ||
    isFlagged("irregularityMax", irregularity, thresholds);

  return {
    status: flagged ? "flagged" : "normal",
    syllables: peaks.length,
    repetitions,
    ratePerSecond,
    irregularity,
  };
}
