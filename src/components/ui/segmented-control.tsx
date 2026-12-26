"use client";

import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/easing";
import { cn } from "@/lib/utils";

type Segment<T extends string> = { value: T; label: string; icon?: LucideIcon };

type SegmentedControlProps<T extends string> = {
  label: string;
  segments: readonly Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Pilihan tunggal; latar putihnya bergeser ke pilihan yang aktif. */
export function SegmentedControl<T extends string>({
  label,
  segments,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const id = useId();

  return (
    <div role="group" aria-label={label} className={cn("flex rounded-full bg-ink/5 p-1", className)}>
      {segments.map(({ value: segmentValue, label: segmentLabel, icon: Icon }) => {
        const selected = segmentValue === value;
        return (
          <button
            key={segmentValue}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(segmentValue)}
            className={cn(
              "relative h-10 flex-1 rounded-full px-2 text-sm font-medium whitespace-nowrap transition-colors sm:px-5",
              selected ? "text-brand-strong" : "text-body hover:text-ink",
            )}
          >
            {selected && (
              <motion.span
                layoutId={id}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="absolute inset-0 rounded-full bg-white shadow-sm"
              />
            )}
            <span className="relative flex items-center justify-center gap-2">
              {Icon && <Icon className="size-4" />}
              {segmentLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
