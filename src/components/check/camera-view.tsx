"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";

type CameraViewProps = {
  stream: MediaStream;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  /** Canvas untuk titik MediaPipe di atas video. */
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  guide?: "face" | "body";
  className?: string;
  children?: React.ReactNode;
};

/** Video ditampilkan seperti cermin agar pengguna mudah memperbaiki posisi. */
export function CameraView({
  stream,
  videoRef,
  canvasRef,
  guide = "face",
  className,
  children,
}: CameraViewProps) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    void video.play().catch(() => undefined);
  }, [stream, videoRef]);

  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden rounded-3xl bg-ink", className)}>
      <video
        ref={videoRef}
        muted
        playsInline
        className="size-full -scale-x-100 object-cover"
        aria-label="Pratinjau kamera"
      />
      {canvasRef && (
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full -scale-x-100 object-cover"
        />
      )}
      {guide === "face" ? (
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-[72%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-white" />
      ) : (
        <div className="pointer-events-none absolute inset-x-[12%] top-[8%] bottom-[30%] rounded-2xl border-2 border-white" />
      )}
      {children}
    </div>
  );
}
