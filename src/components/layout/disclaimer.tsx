import { cn } from "@/lib/utils";

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p role="note" className={cn("max-w-2xl text-sm leading-relaxed", className)}>
      Ini <strong className="font-semibold text-ink">bukan alat diagnosis</strong>. Hasilnya tidak bisa memastikan atau
      menyingkirkan stroke. Keputusan medis tetap di tangan dokter.
    </p>
  );
}
