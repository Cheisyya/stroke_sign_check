import { PhoneCall } from "lucide-react";
import { cn } from "@/lib/utils";

/** Info 119. Sengaja bukan tombol telepon karena web sering dibuka di laptop. */
export function EmergencyCard({ className }: { className?: string }) {
  return (
    <aside
      aria-label="Info darurat 119"
      className={cn("flex items-center gap-3 rounded-2xl bg-danger px-4 py-3 text-white", className)}
    >
      <PhoneCall className="size-5 shrink-0" />
      <p className="text-sm leading-snug sm:text-[15px]">
        Ada tanda stroke? Telepon <strong className="font-semibold">119</strong> dari HP Anda. Gratis, 24 jam.
      </p>
    </aside>
  );
}
