import { distance, isInsidePolygon, mean, type Point } from "@/lib/stroke/math";
import { isFlagged, type Thresholds } from "@/lib/stroke/thresholds";
import type { FaceFrame, SmileResult } from "@/lib/stroke/types";

/** Nomor titik MediaPipe Face Landmarker. "Kanan" berarti sisi kanan pasien. */
export const FACE_POINTS = {
  mouthRight: 61,
  mouthLeft: 291,
  cheekRight: 234,
  cheekLeft: 454,
} as const;

/** Kontur luar bibir, berurutan melingkar. */
const OUTER_LIP_POINTS = [
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185,
];

export const TRACKED_FACE_POINTS = [
  ...new Set([...Object.values(FACE_POINTS), ...OUTER_LIP_POINTS]),
];

/** Urutan cek senyum dalam milidetik sejak rekaman dimulai. */
export const SMILE_PHASES = { neutralEnd: 3000, smileEnd: 7000, total: 10000 } as const;

const SAMPLE_INTERVAL_MS = 500;
const RASTER_SIZE = 40;
const MIN_MOVEMENT = 0.015;
const MIN_FRAMES = 30;

/**
 * Memindahkan titik ke koordinat wajah: titik tengah pipi sebagai pusat,
 * garis pipi sebagai sumbu x, dan lebar wajah sebagai satuan. Dengan begitu
 * gerak kepala dan jarak ke kamera tidak ikut terhitung.
 */
function toFaceSpace(frame: FaceFrame) {
  const right = frame.points[FACE_POINTS.cheekRight];
  const left = frame.points[FACE_POINTS.cheekLeft];
  const width = distance(right, left);
  const origin = { x: (right.x + left.x) / 2, y: (right.y + left.y) / 2 };
  const ux = (left.x - right.x) / width;
  const uy = (left.y - right.y) / width;

  return (point: Point): Point => {
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
    return { x: (dx * ux + dy * uy) / width, y: (-dx * uy + dy * ux) / width };
  };
}

function mouthCorners(frame: FaceFrame) {
  const project = toFaceSpace(frame);
  return {
    right: project(frame.points[FACE_POINTS.mouthRight]),
    left: project(frame.points[FACE_POINTS.mouthLeft]),
  };
}

function sampleEvery(frames: FaceFrame[], intervalMs: number) {
  const samples: FaceFrame[] = [];
  let nextTime = frames[0].t;
  for (const frame of frames) {
    if (frame.t >= nextTime) {
      samples.push(frame);
      nextTime += intervalMs;
    }
  }
  return samples;
}

/** SMM (Ikezawa dkk., 2024): kekompakan gerak sudut bibir kanan dan kiri. */
function smileMovementMatching(frames: FaceFrame[]) {
  const corners = sampleEvery(frames, SAMPLE_INTERVAL_MS).map(mouthCorners);
  let product = 0;
  let rightSquared = 0;
  let leftSquared = 0;

  for (let i = 0; i < corners.length - 1; i++) {
    const dRight = distance(corners[i + 1].right, corners[i].right);
    const dLeft = distance(corners[i + 1].left, corners[i].left);
    product += dRight * dLeft;
    rightSquared += dRight ** 2;
    leftSquared += dLeft ** 2;
  }

  const denominator = Math.sqrt(rightSquared * leftSquared);
  return denominator === 0 ? 0 : product / denominator;
}

/**
 * Nilai satu frame untuk DMS: sisi kanan bibir dilipat ke kiri di garis
 * tengah, lalu bagian yang tidak bertumpuk dibagi luas kedua sisi.
 * Luas dihitung dengan grid supaya tidak perlu operasi poligon yang rumit.
 */
function foldedMouthDifference(frame: FaceFrame) {
  const project = toFaceSpace(frame);
  const lips = OUTER_LIP_POINTS.map((index) => project(frame.points[index]));

  const halfWidth = Math.max(...lips.map((p) => Math.abs(p.x)));
  const top = Math.min(...lips.map((p) => p.y));
  const bottom = Math.max(...lips.map((p) => p.y));
  const cellWidth = halfWidth / RASTER_SIZE;
  const cellHeight = (bottom - top) / RASTER_SIZE;

  let rightArea = 0;
  let leftArea = 0;
  let mismatch = 0;

  for (let col = 0; col < RASTER_SIZE; col++) {
    const x = (col + 0.5) * cellWidth;
    for (let row = 0; row < RASTER_SIZE; row++) {
      const y = top + (row + 0.5) * cellHeight;
      const inRight = isInsidePolygon({ x: -x, y }, lips);
      const inLeft = isInsidePolygon({ x, y }, lips);
      if (inRight) rightArea++;
      if (inLeft) leftArea++;
      if (inRight !== inLeft) mismatch++;
    }
  }

  const total = rightArea + leftArea;
  return total === 0 ? 0 : mismatch / total;
}

/** DMS (Ikezawa dkk., 2024): rata-rata beda bentuk mulut selama tersenyum. */
function mouthShapeDifference(frames: FaceFrame[]) {
  return mean(frames.map(foldedMouthDifference));
}

/** Posisi rata-rata sudut bibir saat wajah diam. */
function restingCorners(neutral: FaceFrame[]) {
  const neutralCorners = neutral.map(mouthCorners);
  return {
    right: {
      x: mean(neutralCorners.map((c) => c.right.x)),
      y: mean(neutralCorners.map((c) => c.right.y)),
    },
    left: {
      x: mean(neutralCorners.map((c) => c.left.x)),
      y: mean(neutralCorners.map((c) => c.left.y)),
    },
  };
}

/** Gerak sudut bibir di frame terakhir dari posisi diam, dibagi lebar wajah. Untuk angka di layar saat merekam. */
export function currentMouthMovement(frames: FaceFrame[]) {
  const neutral = frames.filter((f) => f.t < SMILE_PHASES.neutralEnd);
  if (neutral.length === 0) return null;
  const rest = restingCorners(neutral);
  const current = mouthCorners(frames[frames.length - 1]);
  return { left: distance(current.left, rest.left), right: distance(current.right, rest.right) };
}

/**
 * Rasio jarak gerak (adaptasi Kim dkk., 2015): pergeseran terjauh tiap sudut
 * bibir dari posisi diam, sisi yang lebih kecil dibagi sisi yang lebih besar.
 */
function movementRatio(neutral: FaceFrame[], smiling: FaceFrame[]) {
  const rest = restingCorners(neutral);
  const smilingCorners = smiling.map(mouthCorners);
  const rightReach = Math.max(...smilingCorners.map((c) => distance(c.right, rest.right)));
  const leftReach = Math.max(...smilingCorners.map((c) => distance(c.left, rest.left)));
  const larger = Math.max(rightReach, leftReach);

  return {
    ratio: larger === 0 ? 0 : Math.min(rightReach, leftReach) / larger,
    largestReach: larger,
  };
}

/** Jejak sudut bibir [kanan x, kanan y, kiri x, kiri y] setiap 0,5 detik, untuk disimpan di portal. */
export function mouthCornerTrack(frames: FaceFrame[]): [number, number, number, number][] {
  if (frames.length === 0) return [];
  const round = (value: number) => Math.round(value * 1e4) / 1e4;
  return sampleEvery(frames, SAMPLE_INTERVAL_MS).map((frame) => {
    const { right, left } = mouthCorners(frame);
    return [round(right.x), round(right.y), round(left.x), round(left.y)];
  });
}

export function evaluateSmile(frames: FaceFrame[], thresholds: Thresholds): SmileResult {
  if (frames.length < MIN_FRAMES) {
    return { status: "inconclusive", note: "Wajah tidak cukup lama terlihat jelas oleh kamera." };
  }

  // Waktu frame dihitung sejak rekaman dimulai.
  const neutral = frames.filter((f) => f.t < SMILE_PHASES.neutralEnd);
  const smiling = frames.filter(
    (f) => f.t >= SMILE_PHASES.neutralEnd && f.t < SMILE_PHASES.smileEnd,
  );

  if (neutral.length < 3 || smiling.length < 5) {
    return { status: "inconclusive", note: "Rekaman terputus, gerakan senyum tidak lengkap." };
  }

  const { ratio, largestReach } = movementRatio(neutral, smiling);
  if (largestReach < MIN_MOVEMENT) {
    return { status: "inconclusive", note: "Mulut hampir tidak bergerak, kamera tidak bisa menilai." };
  }

  const smm = smileMovementMatching(frames);
  const dms = mouthShapeDifference(smiling);
  const flagged =
    isFlagged("smmMin", smm, thresholds) ||
    isFlagged("dmsMax", dms, thresholds) ||
    isFlagged("ratioMin", ratio, thresholds);

  return { status: flagged ? "flagged" : "normal", smm, dms, ratio };
}
