import type { Keypoints, RecordingMetrics } from "@/lib/portal/types";

/** Detik mulai tiap gerakan di dalam video sekitar 35 detik. */
export interface VideoSegments {
  smileStart: number;
  armStart: number;
  patakaStart: number;
}

export const DEFAULT_SEGMENTS: VideoSegments = { smileStart: 0, armStart: 11, patakaStart: 28 };

export type VideoAnalysis =
  | { ok: true; metrics: RecordingMetrics; keypoints: Keypoints }
  | { ok: false; reason: string };
