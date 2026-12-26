import {
  FaceLandmarker,
  FilesetResolver,
  PoseLandmarker,
  type FaceLandmarkerResult,
  type PoseLandmarkerResult,
} from "@mediapipe/tasks-vision";
import { POSE_POINTS } from "@/lib/stroke/arm-metrics";
import { TRACKED_FACE_POINTS } from "@/lib/stroke/face-metrics";
import { headPoseFromMatrix, type HeadPose } from "@/lib/stroke/head-pose";
import type { Point } from "@/lib/stroke/math";
import type { ArmSide, FaceFrame, PoseFrame } from "@/lib/stroke/types";

/**
 * Model dan berkas WASM disajikan dari folder public/, jadi MediaPipe berjalan
 * sepenuhnya di perangkat tanpa API key dan tanpa mengirim video ke server.
 * Fungsi pembuat model dipanggil dari Web Worker (lihat vision.worker.ts).
 */
const WASM_PATH = "/mediapipe/wasm";
const FACE_MODEL = "/models/face_landmarker.task";
const POSE_MODEL = "/models/pose_landmarker_lite.task";
const MIN_VISIBILITY = 0.5;

export interface FrameSize {
  width: number;
  height: number;
}

async function withGpuFallback<T>(create: (delegate: "GPU" | "CPU") => Promise<T>) {
  try {
    return await create("GPU");
  } catch {
    return create("CPU");
  }
}

/** Worker hasil build Turbopack memakai importScripts, jadi loader WASM versi non-modul yang dipakai. */
const loadFileset = () => FilesetResolver.forVisionTasks(WASM_PATH);

export async function createFaceLandmarker() {
  const vision = await loadFileset();
  return withGpuFallback((delegate) =>
    FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: FACE_MODEL, delegate },
      runningMode: "VIDEO",
      numFaces: 2,
      outputFacialTransformationMatrixes: true,
    }),
  );
}

export async function createPoseLandmarker() {
  const vision = await loadFileset();
  return withGpuFallback((delegate) =>
    PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: POSE_MODEL, delegate },
      runningMode: "VIDEO",
      numPoses: 1,
    }),
  );
}

export interface FaceReading {
  faceCount: number;
  frame: FaceFrame | null;
  headPose: HeadPose | null;
  /** Semua titik wajah di gambar (0 sampai 1), hanya untuk digambar di layar. */
  landmarks: Point[] | null;
}

/**
 * Mengambil titik yang dipakai rumus saja, dalam satuan piksel supaya jarak
 * horizontal dan vertikal sebanding.
 */
export function readFace(result: FaceLandmarkerResult, t: number, size: FrameSize): FaceReading {
  const faceCount = result.faceLandmarks.length;
  if (faceCount !== 1) return { faceCount, frame: null, headPose: null, landmarks: null };

  const landmarks = result.faceLandmarks[0];
  const points: FaceFrame["points"] = {};
  for (const index of TRACKED_FACE_POINTS) {
    points[index] = { x: landmarks[index].x * size.width, y: landmarks[index].y * size.height };
  }

  const matrix = result.facialTransformationMatrixes[0];
  return {
    faceCount,
    frame: { t, points },
    headPose: matrix ? headPoseFromMatrix(matrix.data) : null,
    landmarks,
  };
}

/** Mengembalikan null bila bahu, siku, atau pergelangan tidak terlihat jelas. */
export function readPose(result: PoseLandmarkerResult, t: number): PoseFrame | null {
  const screen = result.landmarks[0];
  const world = result.worldLandmarks[0];
  if (!screen || !world) return null;

  const indices = Object.values(POSE_POINTS);
  if (indices.some((index) => (screen[index].visibility ?? 0) < MIN_VISIBILITY)) return null;

  const pick = (index: number) => ({ x: world[index].x, y: world[index].y, z: world[index].z });
  const side = (shoulder: number, elbow: number, wrist: number): ArmSide => ({
    shoulder: pick(shoulder),
    elbow: pick(elbow),
    wrist: pick(wrist),
  });

  return {
    t,
    left: side(POSE_POINTS.leftShoulder, POSE_POINTS.leftElbow, POSE_POINTS.leftWrist),
    right: side(POSE_POINTS.rightShoulder, POSE_POINTS.rightElbow, POSE_POINTS.rightWrist),
    screen,
  };
}
