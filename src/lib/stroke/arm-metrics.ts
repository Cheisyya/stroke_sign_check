import { mean } from "@/lib/stroke/math";
import { isFlagged, type Thresholds } from "@/lib/stroke/thresholds";
import type { ArmResult, ArmSide, Point3, PoseFrame } from "@/lib/stroke/types";

/** Nomor titik MediaPipe Pose Landmarker. */
export const POSE_POINTS = {
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
} as const;

export const ARM_TEST_DURATION_MS = 10000;

const WINDOW_MS = 1000;
const MIN_FRAMES = 30;
/** Pergelangan dianggap terangkat bila turunnya kurang dari separuh panjang lengan. */
const RAISED_LIMIT = 0.5;

function length3d(a: Point3, b: Point3) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function armLength(side: ArmSide) {
  return length3d(side.shoulder, side.elbow) + length3d(side.elbow, side.wrist);
}

/** Lengan yang jatuh keluar bingkai tidak menghasilkan frame, jadi jeda panjang tidak boleh dianggap normal. */
function hasLongGap(frames: PoseFrame[]) {
  const times = [0, ...frames.map((f) => f.t), ARM_TEST_DURATION_MS];
  return times.some((t, i) => i > 0 && t - times[i - 1] > WINDOW_MS);
}

function averageY(frames: PoseFrame[], pick: (frame: PoseFrame) => number) {
  return mean(frames.map(pick));
}

/** Detik pertama dan detik terakhir dari frame yang sudah terekam. */
function firstAndLast(frames: PoseFrame[]) {
  const startTime = frames[0].t;
  const endTime = frames[frames.length - 1].t;
  return {
    first: frames.filter((f) => f.t - startTime <= WINDOW_MS),
    last: frames.filter((f) => endTime - f.t <= WINDOW_MS),
  };
}

/** Turunnya tiap pergelangan dibagi panjang lengan. Dipakai hasil akhir dan angka di layar saat merekam. */
export function armDrops(frames: PoseFrame[]) {
  const { first, last } = firstAndLast(frames);
  const drop = (side: "left" | "right") =>
    (averageY(last, (f) => f[side].wrist.y) - averageY(first, (f) => f[side].wrist.y)) /
    mean(first.map((f) => armLength(f[side])));
  const left = drop("left");
  const right = drop("right");
  return { left, right, drift: Math.abs(left - right) };
}

/**
 * Turun = (y pergelangan akhir - y pergelangan awal) / panjang lengan, lalu
 * kiri dan kanan dibandingkan. Koordinat dunia dipakai karena lengan yang
 * mengarah ke kamera tampak memendek di gambar 2D.
 */
export function evaluateArms(frames: PoseFrame[], thresholds: Thresholds): ArmResult {
  if (frames.length < MIN_FRAMES) {
    return { status: "inconclusive", note: "Bahu dan pergelangan tidak cukup lama terlihat." };
  }

  if (hasLongGap(frames)) {
    return {
      status: "inconclusive",
      note: "Lengan sempat tidak terlihat kamera. Mundur sedikit, lalu ulangi. Kalau satu lengan memang jatuh, segera ke IGD.",
    };
  }

  const { first } = firstAndLast(frames);
  const leftLength = mean(first.map((f) => armLength(f.left)));
  const rightLength = mean(first.map((f) => armLength(f.right)));
  if (leftLength === 0 || rightLength === 0) {
    return { status: "inconclusive", note: "Panjang lengan tidak terbaca." };
  }

  const leftRaise =
    (averageY(first, (f) => f.left.wrist.y) - averageY(first, (f) => f.left.shoulder.y)) / leftLength;
  const rightRaise =
    (averageY(first, (f) => f.right.wrist.y) - averageY(first, (f) => f.right.shoulder.y)) /
    rightLength;
  const leftRaised = leftRaise < RAISED_LIMIT;
  const rightRaised = rightRaise < RAISED_LIMIT;

  if (!leftRaised && !rightRaised) {
    return { status: "inconclusive", note: "Kedua lengan belum terangkat lurus ke depan." };
  }
  if (leftRaised !== rightRaised) {
    return { status: "flagged", note: "Satu lengan tidak bisa diangkat setinggi lengan lainnya." };
  }

  const { drift } = armDrops(frames);
  return { status: isFlagged("armDriftMax", drift, thresholds) ? "flagged" : "normal", drift };
}
