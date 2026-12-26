import { POSE_POINTS } from "@/lib/stroke/arm-metrics";
import { FACE_POINTS } from "@/lib/stroke/face-metrics";
import type { Point } from "@/lib/stroke/math";

/** Sama dengan warna brand dan lime di globals.css; canvas tidak membaca kelas Tailwind. */
const BRAND = "#0e9f8d";
const LIME = "#d2dc02";

const ARM_LINES = [
  { start: POSE_POINTS.leftWrist, end: POSE_POINTS.leftElbow },
  { start: POSE_POINTS.leftElbow, end: POSE_POINTS.leftShoulder },
  { start: POSE_POINTS.leftShoulder, end: POSE_POINTS.rightShoulder },
  { start: POSE_POINTS.rightShoulder, end: POSE_POINTS.rightElbow },
  { start: POSE_POINTS.rightElbow, end: POSE_POINTS.rightWrist },
];

/** Ukuran canvas mengikuti video supaya object-cover memotong keduanya dengan cara yang sama. */
function prepare(canvas: HTMLCanvasElement, video: HTMLVideoElement) {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  return canvas.getContext("2d");
}

function drawLines(
  context: CanvasRenderingContext2D,
  points: Point[],
  lines: { start: number; end: number }[],
  color: string,
  width: number,
) {
  const { width: w, height: h } = context.canvas;
  context.beginPath();
  for (const { start, end } of lines) {
    context.moveTo(points[start].x * w, points[start].y * h);
    context.lineTo(points[end].x * w, points[end].y * h);
  }
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

function drawDots(context: CanvasRenderingContext2D, points: Point[], indices: number[], radius: number) {
  const { width: w, height: h } = context.canvas;
  context.fillStyle = LIME;
  for (const index of indices) {
    context.beginPath();
    context.arc(points[index].x * w, points[index].y * h, radius, 0, 2 * Math.PI);
    context.fill();
  }
}

export function clearLandmarks(canvas: HTMLCanvasElement | null) {
  canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
}

/** Jaring wajah, dengan tanda di dua sudut bibir yang diukur. */
export async function drawFace(canvas: HTMLCanvasElement | null, video: HTMLVideoElement, points: Point[] | null) {
  // Dimuat saat dipakai karena halaman cek juga dirender di server.
  const { FaceLandmarker } = await import("@mediapipe/tasks-vision");
  const context = canvas && prepare(canvas, video);
  if (!context || !points) return;
  const unit = context.canvas.width / 640;
  drawLines(context, points, FaceLandmarker.FACE_LANDMARKS_TESSELATION, "rgb(255 255 255 / 0.6)", unit);
  drawDots(context, points, [FACE_POINTS.mouthLeft, FACE_POINTS.mouthRight], 4 * unit);
}

/** Garis bahu, siku, dan pergelangan yang dipakai rumus lengan. */
export function drawArms(canvas: HTMLCanvasElement | null, video: HTMLVideoElement, points: Point[] | null) {
  const context = canvas && prepare(canvas, video);
  if (!context || !points) return;
  const unit = context.canvas.width / 640;
  drawLines(context, points, ARM_LINES, BRAND, 5 * unit);
  drawDots(context, points, Object.values(POSE_POINTS), 7 * unit);
}
