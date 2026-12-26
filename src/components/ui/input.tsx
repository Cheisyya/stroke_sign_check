import { cn } from "@/lib/utils";

const fieldClass =
  "h-12 w-full rounded-2xl border border-muted/50 bg-white px-4 text-base text-ink transition-colors placeholder:text-muted hover:border-brand focus:border-brand-strong focus:outline-none focus:ring-1 focus:ring-brand-strong disabled:opacity-60";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={cn("text-sm font-semibold text-ink", className)} {...props} />;
}
