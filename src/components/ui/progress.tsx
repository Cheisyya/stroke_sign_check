import { cn } from "@/lib/utils";

type ProgressProps = { value: number; className?: string };

export function Progress({ value, className }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-line", className)}
    >
      <div
        className="h-full rounded-full bg-lime transition-[width] duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
