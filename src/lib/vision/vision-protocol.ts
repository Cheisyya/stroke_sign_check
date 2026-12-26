import type { PoseFrame } from "@/lib/stroke/types";
import type { FaceReading, FrameSize } from "@/lib/vision/landmarkers";

export type VisionTask = "face" | "pose";

/** Pesan dari halaman ke worker. */
export type WorkerRequest =
  | { type: "load"; task: VisionTask }
  | { type: "detect"; id: number; task: VisionTask; frame: ImageBitmap; t: number; size: FrameSize };

/** Pesan dari worker ke halaman. */
export type WorkerResponse =
  | { type: "loaded"; task: VisionTask }
  | { type: "load-error"; task: VisionTask; message: string }
  | { type: "face"; id: number; reading: FaceReading }
  | { type: "pose"; id: number; frame: PoseFrame | null }
  | { type: "detect-error"; id: number; message: string };
