export interface Thresholds {
  /** SMM ditandai bila di bawah nilai ini. */
  smmMin: number;
  /** DMS ditandai bila di atas nilai ini. */
  dmsMax: number;
  /** Rasio jarak gerak ditandai bila di bawah nilai ini. */
  ratioMin: number;
  /** Selisih turunnya lengan kiri dan kanan, dibagi panjang lengan. */
  armDriftMax: number;
  /** Jumlah "pa-ta-ka" dalam 5 detik; ditandai bila di bawah nilai ini. */
  patakaMin: number;
  /** Ketidakteraturan jarak suku kata dalam persen. */
  irregularityMax: number;
}

export type ThresholdKey = keyof Thresholds;

/**
 * Batas awal dari PRD. Semuanya titik awal untuk diuji, bukan standar medis.
 * Batas lengan dan ketidakteraturan masih sementara sampai ada uji kecil tim.
 */
export const DEFAULT_THRESHOLDS: Thresholds = {
  smmMin: 0.88,
  dmsMax: 0.16,
  ratioMin: 0.6,
  armDriftMax: 0.1,
  patakaMin: 6,
  irregularityMax: 40,
};

interface ThresholdInfo {
  label: string;
  direction: "below" | "above";
  source: string;
}

export const THRESHOLD_INFO: Record<ThresholdKey, ThresholdInfo> = {
  smmMin: {
    label: "Kekompakan senyum (SMM)",
    direction: "below",
    source: "Tabel 1 Ikezawa dkk., 2024 (38 orang)",
  },
  dmsMax: {
    label: "Beda bentuk mulut (DMS)",
    direction: "above",
    source: "Tabel 1 Ikezawa dkk., 2024 (38 orang)",
  },
  ratioMin: {
    label: "Rasio gerak mulut",
    direction: "below",
    source: "Diadaptasi dari proyek SMILE-FA, belum tervalidasi klinis",
  },
  armDriftMax: {
    label: "Selisih turun lengan",
    direction: "above",
    source: "Sementara, ditetapkan dari uji kecil tim",
  },
  patakaMin: {
    label: "Pa-ta-ka per 5 detik",
    direction: "below",
    source: "Titik tengah dua kelompok Ghoreyshi dkk., 2021",
  },
  irregularityMax: {
    label: "Jeda bicara tidak rata (%)",
    direction: "above",
    source: "Sementara, ditetapkan dari uji kecil tim",
  },
};

export function isFlagged(key: ThresholdKey, value: number, thresholds: Thresholds) {
  const limit = thresholds[key];
  return THRESHOLD_INFO[key].direction === "below" ? value < limit : value > limit;
}
