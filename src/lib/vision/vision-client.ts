import type { PoseFrame } from "@/lib/stroke/types";
import type { FaceReading } from "@/lib/vision/landmarkers";
import type { VisionTask, WorkerRequest, WorkerResponse } from "@/lib/vision/vision-protocol";

/**
 * Penghubung halaman dengan Web Worker MediaPipe. Setiap frame video diubah
 * menjadi ImageBitmap lalu dipindahkan (bukan disalin) ke worker.
 */
type Pending = { resolve: (value: FaceReading | PoseFrame | null) => void; reject: (error: Error) => void };

let worker: Worker | null = null;
let nextId = 0;
const pending = new Map<number, Pending>();
const loads = new Map<VisionTask, { promise: Promise<void>; resolve: () => void; reject: (e: Error) => void }>();

function handleMessage({ data }: MessageEvent<WorkerResponse>) {
  if (data.type === "loaded") {
    loads.get(data.task)?.resolve();
    return;
  }
  if (data.type === "load-error") {
    loads.get(data.task)?.reject(new Error(data.message));
    loads.delete(data.task);
    return;
  }

  const request = pending.get(data.id);
  if (!request) return;
  pending.delete(data.id);

  if (data.type === "face") request.resolve(data.reading);
  else if (data.type === "pose") request.resolve(data.frame);
  else request.reject(new Error(data.message));
}

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL("./vision.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = handleMessage;
  }
  return worker;
}

function send(message: WorkerRequest, transfer: Transferable[] = []) {
  getWorker().postMessage(message, transfer);
}

/** Memuat model sekali; pemanggilan berikutnya memakai model yang sama. */
export function loadVisionTask(task: VisionTask) {
  const existing = loads.get(task);
  if (existing) return existing.promise;

  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  loads.set(task, { promise, resolve, reject });
  send({ type: "load", task });
  return promise;
}

async function detect(task: VisionTask, source: HTMLVideoElement, t: number) {
  const frame = await createImageBitmap(source);
  const id = nextId++;
  const result = new Promise<FaceReading | PoseFrame | null>((resolve, reject) => {
    pending.set(id, { resolve, reject });
  });
  send({ type: "detect", id, task, frame, t, size: { width: source.videoWidth, height: source.videoHeight } }, [frame]);
  return result;
}

/** `t` adalah waktu frame (ms) yang ikut disimpan bersama titik wajah. */
export function detectFace(source: HTMLVideoElement, t: number) {
  return detect("face", source, t) as Promise<FaceReading>;
}

export function detectPose(source: HTMLVideoElement, t: number) {
  return detect("pose", source, t) as Promise<PoseFrame | null>;
}
