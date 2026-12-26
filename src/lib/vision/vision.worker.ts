/// <reference lib="webworker" />
import type { FaceLandmarker, PoseLandmarker } from "@mediapipe/tasks-vision";
import { createFaceLandmarker, createPoseLandmarker, readFace, readPose } from "@/lib/vision/landmarkers";
import type { VisionTask, WorkerRequest, WorkerResponse } from "@/lib/vision/vision-protocol";

/**
 * MediaPipe dijalankan di Web Worker karena detectForVideo() cukup berat dan
 * bisa membuat tampilan tersendat bila berjalan di thread utama.
 */
const scope = self as unknown as DedicatedWorkerGlobalScope;

let face: Promise<FaceLandmarker> | null = null;
let pose: Promise<PoseLandmarker> | null = null;
let lastTimestamp = 0;

const post = (message: WorkerResponse) => scope.postMessage(message);

const loadFace = () => (face ??= createFaceLandmarker());
const loadPose = () => (pose ??= createPoseLandmarker());
const load = (task: VisionTask) => (task === "face" ? loadFace() : loadPose());

/** Mode VIDEO menolak waktu yang sama atau mundur, jadi waktunya dijaga selalu naik. */
function nextTimestamp() {
  lastTimestamp = Math.max(performance.now(), lastTimestamp + 1);
  return lastTimestamp;
}

scope.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  if (data.type === "load") {
    try {
      await load(data.task);
      post({ type: "loaded", task: data.task });
    } catch (error) {
      console.error("Model MediaPipe gagal dimuat:", error);
      if (data.task === "face") face = null;
      else pose = null;
      post({ type: "load-error", task: data.task, message: String(error) });
    }
    return;
  }

  const { id, task, frame, t, size } = data;
  try {
    if (task === "face") {
      const result = (await loadFace()).detectForVideo(frame, nextTimestamp());
      post({ type: "face", id, reading: readFace(result, t, size) });
    } else {
      const result = (await loadPose()).detectForVideo(frame, nextTimestamp());
      post({ type: "pose", id, frame: readPose(result, t) });
    }
  } catch (error) {
    post({ type: "detect-error", id, message: String(error) });
  } finally {
    frame.close();
  }
};
