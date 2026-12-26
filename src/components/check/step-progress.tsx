import { cn } from "@/lib/utils";

type StepProgressProps = {
  steps: readonly { id: string; label: string }[];
  currentIndex: number;
  skipped: ReadonlySet<string>;
};

/** Bilah kemajuan. Hanya nama langkah yang sedang berjalan yang ditulis supaya tetap ringkas. */
export function StepProgress({ steps, currentIndex, skipped }: StepProgressProps) {
  return (
    <div>
      <p className="mb-2.5 flex justify-between text-sm">
        <span className="font-medium text-ink">{steps[currentIndex].label}</span>
        <span className="text-body">
          {currentIndex + 1} dari {steps.length}
        </span>
      </p>
      <ol className="grid auto-cols-fr grid-flow-col gap-1.5" aria-label="Langkah pemeriksaan">
        {steps.map((step, index) => {
          const wasSkipped = skipped.has(step.id);
          const filled = index <= currentIndex && !wasSkipped;
          return (
            <li
              key={step.id}
              aria-current={index === currentIndex ? "step" : undefined}
              className="h-1.5 overflow-hidden rounded-full bg-ink/10"
            >
              <span
                className={cn(
                  "block h-full origin-left rounded-full bg-linear-to-r from-brand-strong to-brand transition-transform duration-700 ease-out",
                  !filled && "scale-x-0",
                )}
              />
              <span className="sr-only">
                {step.label}
                {wasSkipped && " (dilewati)"}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
