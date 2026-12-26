import type { AgeGroup, NewRecording, RecordingMetrics } from "@/lib/portal/types";

/**
 * Data contoh untuk menguji alur portal versi lomba. Semua ditandai
 * isSample = true dan bukan data pasien.
 */
type Profile = { [K in keyof RecordingMetrics]: [mean: number, sd: number] };

const PROFILES: Record<string, Profile> = {
  strokeMild: {
    smm: [0.86, 0.05], dms: [0.17, 0.04], ratio: [0.62, 0.14],
    armDrift: [0.11, 0.06], pataka: [5.4, 1.1], irregularity: [36, 10],
  },
  strokeSevere: {
    smm: [0.78, 0.06], dms: [0.24, 0.05], ratio: [0.45, 0.12],
    armDrift: [0.22, 0.08], pataka: [4.2, 1.0], irregularity: [48, 12],
  },
  healthy: {
    smm: [0.95, 0.025], dms: [0.1, 0.03], ratio: [0.84, 0.07],
    armDrift: [0.04, 0.025], pataka: [7.3, 0.9], irregularity: [20, 7],
  },
  mimic: {
    smm: [0.84, 0.06], dms: [0.19, 0.05], ratio: [0.55, 0.14],
    armDrift: [0.05, 0.03], pataka: [6.8, 1.0], irregularity: [24, 8],
  },
};

const AGE_GROUPS: AgeGroup[] = ["18-39", "40-59", "60+"];

/** Pembangkit angka acak Mulberry32 agar data contoh bisa diulang. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normal(random: () => number, mean: number, sd: number) {
  const u = 1 - random();
  const v = random();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function sampleMetrics(random: () => number, profile: Profile): RecordingMetrics {
  const draw = (key: keyof RecordingMetrics, min: number, max: number) => {
    const [mean, sd] = profile[key];
    return Math.min(max, Math.max(min, normal(random, mean, sd)));
  };
  return {
    smm: draw("smm", 0, 1),
    dms: draw("dms", 0, 1),
    ratio: draw("ratio", 0, 1),
    armDrift: draw("armDrift", 0, 1),
    pataka: draw("pataka", 1, 12),
    irregularity: draw("irregularity", 1, 100),
  };
}

function randomCode(random: () => number) {
  return `CTH-${Math.floor(random() * 0xffffff).toString(16).toUpperCase().padStart(6, "0")}`;
}

/** 15 stroke ringan-sedang + 10 berat, dan 15 sehat + 10 mirip stroke, sesuai usulan PRD. */
export function generateSampleBatch(officer: string, seed = Date.now()): NewRecording[] {
  const random = createRandom(seed);
  const pickAge = () => AGE_GROUPS[Math.floor(random() * AGE_GROUPS.length)];
  const base = { keypoints: null, officer, isSample: true };

  const stroke = (severity: "ringan_sedang" | "berat"): NewRecording => ({
    ...base,
    code: randomCode(random),
    group: "stroke",
    severity,
    affected: severity === "berat" ? ["wajah", "lengan", "bicara"] : ["wajah"],
    nonStrokeKind: null,
    ageGroup: pickAge(),
    metrics: sampleMetrics(random, severity === "berat" ? PROFILES.strokeSevere : PROFILES.strokeMild),
  });

  const nonStroke = (kind: "sehat" | "mirip_stroke"): NewRecording => ({
    ...base,
    code: randomCode(random),
    group: "non_stroke",
    severity: null,
    affected: [],
    nonStrokeKind: kind,
    ageGroup: pickAge(),
    metrics: sampleMetrics(random, kind === "sehat" ? PROFILES.healthy : PROFILES.mimic),
  });

  return [
    ...Array.from({ length: 15 }, () => stroke("ringan_sedang")),
    ...Array.from({ length: 10 }, () => stroke("berat")),
    ...Array.from({ length: 15 }, () => nonStroke("sehat")),
    ...Array.from({ length: 10 }, () => nonStroke("mirip_stroke")),
  ];
}
