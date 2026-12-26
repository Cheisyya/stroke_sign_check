import { cn } from "@/lib/utils";

/** Label pembungkus radio atau checkbox; tampilannya berubah saat input di dalamnya terpilih. */
export function OptionCard({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      className={cn(
        "flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-muted/40 bg-white px-4 py-3 text-[15px] font-medium text-body transition-colors",
        "hover:border-brand has-[:checked]:border-brand-strong has-[:checked]:bg-brand-soft has-[:checked]:text-brand-strong",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-strong",
        className,
      )}
      {...props}
    />
  );
}

export function Checkbox({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return <input type="checkbox" className={cn("size-5 shrink-0 accent-brand-strong", className)} {...props} />;
}
