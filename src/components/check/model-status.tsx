import { AlertTriangle, Loader2 } from "lucide-react";

type ModelStatusProps = { status: "loading" | "ready" | "error" };

export function ModelStatus({ status }: ModelStatusProps) {
  if (status === "ready") return null;

  return (
    <div className="absolute inset-0 grid place-items-center bg-brand-strong p-6 text-center text-white">
      {status === "loading" ? (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin" />
          <p className="max-w-xs">Menyiapkan kamera…</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <AlertTriangle className="size-8" />
          <p className="max-w-xs">Kamera belum bisa dipakai. Lewati langkah ini dan lanjut ke pertanyaan.</p>
        </div>
      )}
    </div>
  );
}
