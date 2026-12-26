import { useEffect, useState } from "react";
import { loadVisionTask } from "@/lib/vision/vision-client";
import type { VisionTask } from "@/lib/vision/vision-protocol";

type LandmarkerStatus = "loading" | "ready" | "error";

/** Memuat model MediaPipe di Web Worker; model yang sama dipakai ulang di langkah berikutnya. */
export function useLandmarker(task: VisionTask) {
  const [status, setStatus] = useState<LandmarkerStatus>("loading");

  useEffect(() => {
    let cancelled = false;
    loadVisionTask(task)
      .then(() => !cancelled && setStatus("ready"))
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [task]);

  return status;
}
