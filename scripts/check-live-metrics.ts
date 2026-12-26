/** Uji kecil angka gerak live. Jalankan: npx tsx scripts/check-live-metrics.ts */
import assert from "node:assert/strict";
import { armDrops, evaluateArms } from "../src/lib/stroke/arm-metrics";
import { currentMouthMovement, TRACKED_FACE_POINTS } from "../src/lib/stroke/face-metrics";
import { isMostlyStraight } from "../src/lib/stroke/head-pose";
import { DEFAULT_THRESHOLDS } from "../src/lib/stroke/thresholds";
import type { ArmSide, FaceFrame, PoseFrame } from "../src/lib/stroke/types";

const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

// Panjang lengan 0,5 m; tangan kiri turun 0,1 m setelah 5 detik.
const arm = (wristY: number): ArmSide => ({
  shoulder: { x: 0, y: 0, z: 0 },
  elbow: { x: 0, y: 0, z: -0.25 },
  wrist: { x: 0, y: wristY, z: -0.5 },
});
const poses: PoseFrame[] = Array.from({ length: 100 }, (_, i) => ({
  t: i * 100,
  left: arm(i < 50 ? 0 : 0.1),
  right: arm(0),
  screen: [],
}));
near(armDrops(poses.slice(0, 1)).drift, 0);
near(armDrops(poses).left, 0.2);
near(armDrops(poses).right, 0);
near(evaluateArms(poses, DEFAULT_THRESHOLDS).drift!, 0.2);
assert.equal(evaluateArms(poses, DEFAULT_THRESHOLDS).status, "flagged");
// Lengan hilang di akhir, di awal, atau di tengah rekaman tidak boleh dinilai normal.
for (const visible of [poses.slice(0, 40), poses.slice(20), poses.filter((p) => p.t < 3000 || p.t > 6000)]) {
  assert.equal(evaluateArms(visible, DEFAULT_THRESHOLDS).status, "inconclusive");
}

// Lebar wajah 100 piksel; sudut bibir kiri bergeser 10 piksel saat senyum.
const face = (t: number, leftShift: number): FaceFrame => {
  const points: FaceFrame["points"] = Object.fromEntries(TRACKED_FACE_POINTS.map((i) => [i, { x: 50, y: 50 }]));
  points[234] = { x: 0, y: 0 };
  points[454] = { x: 100, y: 0 };
  points[61] = { x: 30, y: 50 };
  points[291] = { x: 70 + leftShift, y: 50 };
  return { t, points };
};
assert.equal(currentMouthMovement([face(4000, 10)]), null);
const movement = currentMouthMovement([face(0, 0), face(1000, 0), face(4000, 10)])!;
near(movement.left, 0.1);
near(movement.right, 0);

// Minimal 80% rekaman harus menghadap kamera.
const poseList = (straight: number, turned: number) => [
  ...Array.from({ length: straight }, () => ({ yaw: 3, pitch: 0, roll: 0 })),
  ...Array.from({ length: turned }, () => ({ yaw: 20, pitch: 0, roll: 0 })),
];
assert.equal(isMostlyStraight(poseList(8, 2)), true);
assert.equal(isMostlyStraight(poseList(7, 3)), false);
assert.equal(isMostlyStraight([...poseList(7, 0), null, null, null]), false);
assert.equal(isMostlyStraight([]), false);

console.log("ok");
